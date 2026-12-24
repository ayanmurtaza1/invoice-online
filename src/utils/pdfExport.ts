import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import QRCode from 'qrcode';
import type { Invoice } from '../types/invoice';
import { calculateInvoiceTotals, formatCurrency, formatDateShort, resolveInvoiceStatus } from './invoiceMath';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return [15, 76, 58];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function pdfSafeCurrency(amount: number, currency: Invoice['currency']): string {
  // jsPDF built-in Helvetica handles ASCII reliably; replace non-ASCII symbols like ₹ if needed
  const formatted = formatCurrency(amount, currency);
  return formatted.replace(/₹/g, 'INR ');
}

export async function exportInvoicePdf(invoice: Invoice): Promise<void> {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const contentWidth = pageWidth - margin * 2;
  const accent = hexToRgb(invoice.accentColor);
  const totals = calculateInvoiceTotals(invoice);
  const status = resolveInvoiceStatus(invoice);

  // Subtle top bar on executive template
  if (invoice.template === 'executive') {
    doc.setFillColor(accent[0], accent[1], accent[2]);
    doc.rect(0, 0, pageWidth, 8, 'F');
  }

  let y = 48;

  // Logo + Business Name
  let leftX = margin;
  if (invoice.logoDataUrl && /^data:image\/(png|jpeg|jpg|webp);base64,/i.test(invoice.logoDataUrl)) {
    try {
      const format = invoice.logoDataUrl.includes('png') ? 'PNG' : 'JPEG';
      doc.addImage(invoice.logoDataUrl, format, leftX, y - 6, 38, 38);
      leftX += 48;
    } catch {
      // Ignore unreadable image format
    }
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(17, 24, 39);
  doc.text(invoice.from.name || 'Your Business', leftX, y + 10);

  // Right header: INVOICE + number
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(invoice.template === 'classic' ? 24 : 20);
  doc.setTextColor(accent[0], accent[1], accent[2]);
  doc.text('INVOICE', pageWidth - margin, y + 10, { align: 'right' });

  doc.setFont('courier', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(invoice.invoiceNumber || 'DRAFT', pageWidth - margin, y + 26, { align: 'right' });

  // Business contact lines
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  const fromLines: string[] = [];
  if (invoice.from.address) fromLines.push(...invoice.from.address.split('\n').filter(Boolean));
  if (invoice.from.email) fromLines.push(invoice.from.email);
  if (invoice.from.phone) fromLines.push(invoice.from.phone);
  if (invoice.from.website) fromLines.push(invoice.from.website);
  if (invoice.from.taxId) fromLines.push(`${invoice.from.taxIdLabel || 'Tax ID'}: ${invoice.from.taxId}`);

  let fromY = y + 32;
  for (const line of fromLines) {
    doc.text(line, margin, fromY);
    fromY += 12;
  }

  // Right metadata lines
  const metaItems: [string, string][] = [
    ['Status', status.charAt(0).toUpperCase() + status.slice(1)],
    ['Issued', formatDateShort(invoice.issueDate)],
    ['Due Date', formatDateShort(invoice.dueDate)],
  ];
  if (invoice.referenceNumber) {
    metaItems.push(['Reference', invoice.referenceNumber]);
  }

  let metaY = y + 48;
  for (const [label, val] of metaItems) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(label, pageWidth - margin - 108, metaY);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(17, 24, 39);
    doc.text(val, pageWidth - margin, metaY, { align: 'right' });
    metaY += 14;
  }

  y = Math.max(fromY, metaY) + 14;

  // Hairline divider
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(invoice.template === 'classic' ? 1.5 : 0.75);
  doc.line(margin, y, pageWidth - margin, y);
  y += 20;

  // Bill To & optional Ship To
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('BILL TO', margin, y);
  if (invoice.shipTo.trim()) {
    doc.text('SHIP TO', margin + contentWidth * 0.42, y);
  }
  doc.text('BALANCE DUE', pageWidth - margin, y, { align: 'right' });

  y += 14;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(17, 24, 39);
  doc.text(invoice.billTo.name || 'Client Name', margin, y);

  doc.setFont('courier', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(accent[0], accent[1], accent[2]);
  doc.text(pdfSafeCurrency(totals.balanceDue, invoice.currency), pageWidth - margin, y + 4, { align: 'right' });

  let billY = y + 14;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  const billLines: string[] = [];
  if (invoice.billTo.address) billLines.push(...invoice.billTo.address.split('\n').filter(Boolean));
  if (invoice.billTo.email) billLines.push(invoice.billTo.email);
  if (invoice.billTo.phone) billLines.push(invoice.billTo.phone);
  if (invoice.billTo.taxId) billLines.push(`Tax ID: ${invoice.billTo.taxId}`);
  for (const line of billLines) {
    doc.text(line, margin, billY);
    billY += 12;
  }

  let shipY = y;
  if (invoice.shipTo.trim()) {
    const shipLines = invoice.shipTo.split('\n').filter(Boolean);
    for (const line of shipLines) {
      doc.text(line, margin + contentWidth * 0.42, shipY);
      shipY += 12;
    }
  }

  y = Math.max(billY, shipY) + 18;

  // Line items table
  const hasAnyLineDiscount = invoice.items.some((item) => item.discountPercent > 0);
  const headRow = hasAnyLineDiscount
    ? ['Description', 'Qty', 'Rate', 'Disc.', 'Amount']
    : ['Description', 'Qty', 'Rate', 'Amount'];

  const bodyRows = invoice.items.map((item, idx) => {
    const lineCalc = totals.lines[idx];
    const descParts = [item.description || 'Untitled item'];
    if (item.details.trim()) descParts.push(item.details.trim());
    if (item.sku.trim()) descParts.push(`SKU: ${item.sku.trim()}`);
    const descText = descParts.join('\n');
    const qtyLabel = item.unit ? `${item.quantity} ${item.unit}` : String(item.quantity);
    const amountLabel = pdfSafeCurrency(lineCalc ? lineCalc.net : 0, invoice.currency);
    const rateLabel = pdfSafeCurrency(item.rate, invoice.currency);

    if (hasAnyLineDiscount) {
      return [descText, qtyLabel, rateLabel, item.discountPercent > 0 ? `${item.discountPercent}%` : '—', amountLabel];
    }
    return [descText, qtyLabel, rateLabel, amountLabel];
  });

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    head: [headRow],
    body: bodyRows,
    theme: invoice.template === 'minimal' ? 'plain' : 'striped',
    headStyles:
      invoice.template === 'minimal'
        ? {
            fillColor: [255, 255, 255],
            textColor: [100, 116, 139],
            fontSize: 8,
            fontStyle: 'bold',
            cellPadding: { top: 6, bottom: 6, left: 4, right: 4 },
            lineColor: [226, 232, 240],
            lineWidth: { bottom: 1 },
          }
        : {
            fillColor: accent,
            textColor: [255, 255, 255],
            fontSize: 8.5,
            fontStyle: 'bold',
            cellPadding: { top: 8, bottom: 8, left: 8, right: 8 },
          },
    bodyStyles: {
      fontSize: 8.5,
      textColor: [30, 41, 59],
      cellPadding: { top: 8, bottom: 8, left: invoice.template === 'minimal' ? 4 : 8, right: invoice.template === 'minimal' ? 4 : 8 },
      lineColor: [226, 232, 240],
    },
    alternateRowStyles: invoice.template === 'minimal' ? undefined : { fillColor: [248, 250, 252] },
    columnStyles: hasAnyLineDiscount
      ? {
          0: { cellWidth: contentWidth * 0.48 },
          1: { halign: 'right' },
          2: { halign: 'right' },
          3: { halign: 'right' },
          4: { halign: 'right', fontStyle: 'bold' },
        }
      : {
          0: { cellWidth: contentWidth * 0.56 },
          1: { halign: 'right' },
          2: { halign: 'right' },
          3: { halign: 'right', fontStyle: 'bold' },
        },
  });

  const finalTableY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 60;
  let bottomY = finalTableY + 22;

  if (bottomY > pageHeight - 170) {
    doc.addPage();
    bottomY = 48;
  }

  // Totals block (right column)
  const totalsX = pageWidth - margin - 200;
  const drawTotalRow = (label: string, value: string, bold = false, highlight = false) => {
    if (highlight) {
      doc.setFillColor(248, 250, 252);
      doc.rect(totalsX - 8, bottomY - 12, 208, 22, 'F');
    }
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(bold ? 10 : 8.5);
    doc.setTextColor(highlight ? accent[0] : 71, highlight ? accent[1] : 85, highlight ? accent[2] : 105);
    doc.text(label, totalsX, bottomY);
    doc.setFont('courier', bold ? 'bold' : 'normal');
    doc.setTextColor(highlight ? accent[0] : 17, highlight ? accent[1] : 24, highlight ? accent[2] : 39);
    doc.text(value, pageWidth - margin, bottomY, { align: 'right' });
    bottomY += 18;
  };

  drawTotalRow('Subtotal', pdfSafeCurrency(totals.subtotal, invoice.currency));
  if (totals.invoiceDiscountAmount > 0) {
    const label =
      invoice.discountType === 'percent' ? `Discount (${invoice.discountValue}%)` : 'Discount';
    drawTotalRow(label, `-${pdfSafeCurrency(totals.invoiceDiscountAmount, invoice.currency)}`);
  }
  if (totals.taxTotal > 0 || invoice.taxRate > 0) {
    const taxSuffix = invoice.taxMode === 'inclusive' ? ' incl.' : '';
    drawTotalRow(
      `${invoice.taxLabel || 'Tax'} (${invoice.taxRate}%${taxSuffix})`,
      pdfSafeCurrency(totals.taxTotal, invoice.currency)
    );
  }
  if (totals.shippingAmount > 0) {
    drawTotalRow(invoice.shippingLabel || 'Additional fee', pdfSafeCurrency(totals.shippingAmount, invoice.currency));
  }

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.75);
  doc.line(totalsX, bottomY - 8, pageWidth - margin, bottomY - 8);
  bottomY += 4;

  drawTotalRow('Total', pdfSafeCurrency(totals.grandTotal, invoice.currency), true);
  if (totals.amountPaid > 0) {
    drawTotalRow('Paid / Deposit', `-${pdfSafeCurrency(totals.amountPaid, invoice.currency)}`);
  }
  drawTotalRow('Balance Due', pdfSafeCurrency(totals.balanceDue, invoice.currency), true, true);

  // Payment details & QR code (left column alongside totals)
  let leftY = finalTableY + 22;
  const maxLeftWidth = contentWidth - 224;

  if (invoice.bankDetails.trim()) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('PAYMENT INSTRUCTIONS', margin, leftY);
    leftY += 12;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    const wrapped = doc.splitTextToSize(invoice.bankDetails.trim(), maxLeftWidth);
    doc.text(wrapped, margin, leftY);
    leftY += wrapped.length * 11 + 10;
  }

  if (invoice.showQrCode && invoice.paymentLink.trim()) {
    try {
      const qrDataUrl = await QRCode.toDataURL(invoice.paymentLink.trim(), {
        width: 140,
        margin: 1,
        color: { dark: '#111827', light: '#FFFFFF' },
      });
      if (leftY + 64 < pageHeight - 40) {
        doc.addImage(qrDataUrl, 'PNG', margin, leftY, 56, 56);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(17, 24, 39);
        doc.text('Scan to pay online', margin + 64, leftY + 22);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        const linkLines = doc.splitTextToSize(invoice.paymentLink.trim(), Math.max(80, maxLeftWidth - 68));
        doc.text(linkLines.slice(0, 2), margin + 64, leftY + 34);
        leftY += 68;
      }
    } catch {
      // Skip QR if malformed
    }
  }

  let footerY = Math.max(bottomY, leftY) + 18;
  if (invoice.notes.trim() || invoice.terms.trim()) {
    if (footerY > pageHeight - 100) {
      doc.addPage();
      footerY = 48;
    }
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.75);
    doc.line(margin, footerY, pageWidth - margin, footerY);
    footerY += 16;

    if (invoice.notes.trim()) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text('NOTES', margin, footerY);
      footerY += 12;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      const notesWrapped = doc.splitTextToSize(invoice.notes.trim(), contentWidth);
      doc.text(notesWrapped, margin, footerY);
      footerY += notesWrapped.length * 11 + 12;
    }

    if (invoice.terms.trim()) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text('TERMS & CONDITIONS', margin, footerY);
      footerY += 12;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      const termsWrapped = doc.splitTextToSize(invoice.terms.trim(), contentWidth);
      doc.text(termsWrapped, margin, footerY);
    }
  }

  const safeFilename = (invoice.invoiceNumber || 'invoice').replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(`${safeFilename}.pdf`);
}
