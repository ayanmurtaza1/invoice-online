import { jsPDF } from 'jspdf';
import autoTable, { type CellDef } from 'jspdf-autotable';
import QRCode from 'qrcode';
import { CURRENCIES, type Invoice } from '../types/invoice';
import { calculateInvoiceTotals, formatDateShort, resolveInvoiceStatus } from './invoiceMath';

const PDF_CURRENCY_PREFIX: Record<Invoice['currency'], string> = {
  USD: '$',
  EUR: 'EUR ',
  GBP: 'GBP ',
  CAD: 'CA$',
  AUD: 'A$',
  INR: 'INR ',
  JPY: 'JPY ',
  SGD: 'S$',
  AED: 'AED ',
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return [15, 76, 58];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

/** Normalizes whitespace and strips invisible Unicode spaces that break jsPDF spacing. */
function pdfSafeText(value: string): string {
  return value.replace(/[\u00A0\u2007\u202F]/g, ' ').replace(/\r/g, '');
}

/** Formats currency using guaranteed ASCII symbols so built-in PDF fonts never garble or stretch text. */
function pdfSafeCurrency(amount: number, currency: Invoice['currency']): string {
  const meta = CURRENCIES[currency] ?? CURRENCIES.USD;
  const prefix = PDF_CURRENCY_PREFIX[meta.code] ?? `${meta.code} `;
  const safeVal = Number.isFinite(amount) ? amount : 0;
  const sign = safeVal < 0 ? '-' : '';
  const absVal = Math.abs(safeVal);
  const locale = meta.code === 'INR' ? 'en-IN' : 'en-US';
  const formattedNumber = new Intl.NumberFormat(locale, {
    minimumFractionDigits: meta.decimals,
    maximumFractionDigits: meta.decimals,
  }).format(absVal);
  return `${sign}${prefix}${pdfSafeText(formattedNumber)}`;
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

  if (invoice.template === 'executive') {
    doc.setFillColor(accent[0], accent[1], accent[2]);
    doc.rect(0, 0, pageWidth, 8, 'F');
  }

  let y = 48;

  // Logo + Business Name (with clear gutter below logo and before right metadata column)
  const rightMetaWidth = 205;
  const maxLeftHeaderWidth = contentWidth - rightMetaWidth - 18;
  let leftX = margin;
  let hasLogo = false;
  if (invoice.logoDataUrl && /^data:image\/(png|jpeg|jpg|webp);base64,/i.test(invoice.logoDataUrl)) {
    try {
      const format = invoice.logoDataUrl.includes('png') ? 'PNG' : 'JPEG';
      doc.addImage(invoice.logoDataUrl, format, leftX, y - 6, 36, 36);
      leftX += 46;
      hasLogo = true;
    } catch {
      // Ignore unreadable image format
    }
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(17, 24, 39);
  const bizName = pdfSafeText(invoice.from.name || 'Your Business');
  const bizNameMaxWidth = Math.max(120, maxLeftHeaderWidth - (hasLogo ? 46 : 0));
  const bizNameLines: string[] = doc.splitTextToSize(bizName, bizNameMaxWidth);
  doc.text(bizNameLines, leftX, y + 10);
  const bizNameBottomY = y + 10 + (bizNameLines.length - 1) * 18;

  // Right header: INVOICE + number
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(invoice.template === 'classic' ? 24 : 20);
  doc.setTextColor(accent[0], accent[1], accent[2]);
  doc.text('INVOICE', pageWidth - margin, y + 10, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(pdfSafeText(invoice.invoiceNumber || 'DRAFT'), pageWidth - margin, y + 26, { align: 'right' });

  // Business contact lines (always starts cleanly below the logo bottom edge y + 30)
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  const fromLines: string[] = [];
  if (invoice.from.address) fromLines.push(...invoice.from.address.split('\n').filter(Boolean));
  if (invoice.from.email) fromLines.push(invoice.from.email);
  if (invoice.from.phone) fromLines.push(invoice.from.phone);
  if (invoice.from.website) fromLines.push(invoice.from.website);
  if (invoice.from.taxId) fromLines.push(`${invoice.from.taxIdLabel || 'Tax ID'}: ${invoice.from.taxId}`);

  let fromY = hasLogo ? Math.max(y + 44, bizNameBottomY + 20) : Math.max(y + 26, bizNameBottomY + 14);
  for (const rawLine of fromLines) {
    const wrapped: string[] = doc.splitTextToSize(pdfSafeText(rawLine), maxLeftHeaderWidth);
    doc.text(wrapped, margin, fromY);
    fromY += wrapped.length * 12;
  }

  // Right metadata lines (wide column + wrapped values so labels never overlap values)
  const metaItems: [string, string][] = [
    ['Status', status.charAt(0).toUpperCase() + status.slice(1)],
    ['Issued', formatDateShort(invoice.issueDate)],
    ['Due Date', formatDateShort(invoice.dueDate)],
  ];
  if (invoice.referenceNumber) {
    metaItems.push(['Reference', pdfSafeText(invoice.referenceNumber)]);
  }

  const metaLabelX = pageWidth - margin - rightMetaWidth;
  const metaValMaxWidth = rightMetaWidth - 62;
  let metaY = y + 44;
  for (const [label, val] of metaItems) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(label, metaLabelX, metaY);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(17, 24, 39);
    const valLines: string[] = doc.splitTextToSize(val, metaValMaxWidth);
    doc.text(valLines, pageWidth - margin, metaY, { align: 'right' });
    metaY += Math.max(1, valLines.length) * 12 + 2;
  }

  y = Math.max(fromY, metaY) + 14;

  // Hairline divider
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(invoice.template === 'classic' ? 1.5 : 0.75);
  doc.line(margin, y, pageWidth - margin, y);
  y += 20;

  // Bill To, optional Ship To & Balance Due
  const hasShipTo = Boolean(invoice.shipTo.trim());
  const billMaxWidth = hasShipTo ? contentWidth * 0.34 : contentWidth * 0.58;
  const shipX = margin + contentWidth * 0.38;
  const shipMaxWidth = contentWidth * 0.28;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('BILL TO', margin, y);
  if (hasShipTo) {
    doc.text('SHIP TO', shipX, y);
  }
  doc.text('BALANCE DUE', pageWidth - margin, y, { align: 'right' });

  y += 14;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(17, 24, 39);
  const clientNameLines: string[] = doc.splitTextToSize(
    pdfSafeText(invoice.billTo.name || 'Client Name'),
    billMaxWidth
  );
  doc.text(clientNameLines, margin, y);

  // Auto-fit Balance Due font size so even large totals stay inside the right margin
  const balanceText = pdfSafeCurrency(totals.balanceDue, invoice.currency);
  let balanceFontSize = 16;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(balanceFontSize);
  while (balanceFontSize > 11 && doc.getTextWidth(balanceText) > 155) {
    balanceFontSize -= 1;
    doc.setFontSize(balanceFontSize);
  }
  doc.setTextColor(accent[0], accent[1], accent[2]);
  doc.text(balanceText, pageWidth - margin, y + 3, { align: 'right' });

  let billY = y + clientNameLines.length * 13 + 2;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  const billLines: string[] = [];
  if (invoice.billTo.address) billLines.push(...invoice.billTo.address.split('\n').filter(Boolean));
  if (invoice.billTo.email) billLines.push(invoice.billTo.email);
  if (invoice.billTo.phone) billLines.push(invoice.billTo.phone);
  if (invoice.billTo.taxId) billLines.push(`Tax ID: ${invoice.billTo.taxId}`);
  for (const rawLine of billLines) {
    const wrapped: string[] = doc.splitTextToSize(pdfSafeText(rawLine), billMaxWidth);
    doc.text(wrapped, margin, billY);
    billY += wrapped.length * 12;
  }

  let shipY = y;
  if (hasShipTo) {
    const shipLines = invoice.shipTo.split('\n').filter(Boolean);
    for (const rawLine of shipLines) {
      const wrapped: string[] = doc.splitTextToSize(pdfSafeText(rawLine), shipMaxWidth);
      doc.text(wrapped, shipX, shipY);
      shipY += wrapped.length * 12;
    }
  }

  y = Math.max(billY, shipY) + 18;

  // Line items table with explicit right-aligned headers matching right-aligned values
  const hasAnyLineDiscount = invoice.items.some((item) => item.discountPercent > 0);
  const headRow: CellDef[] = hasAnyLineDiscount
    ? [
        { content: 'Description', styles: { halign: 'left' } },
        { content: 'Qty', styles: { halign: 'right' } },
        { content: 'Rate', styles: { halign: 'right' } },
        { content: 'Disc.', styles: { halign: 'right' } },
        { content: 'Amount', styles: { halign: 'right' } },
      ]
    : [
        { content: 'Description', styles: { halign: 'left' } },
        { content: 'Qty', styles: { halign: 'right' } },
        { content: 'Rate', styles: { halign: 'right' } },
        { content: 'Amount', styles: { halign: 'right' } },
      ];

  const bodyRows = invoice.items.map((item, idx) => {
    const lineCalc = totals.lines[idx];
    const descParts = [pdfSafeText(item.description || 'Untitled item')];
    if (item.details.trim()) descParts.push(pdfSafeText(item.details.trim()));
    if (item.sku.trim()) descParts.push(`SKU: ${pdfSafeText(item.sku.trim())}`);
    const descText = descParts.join('\n');
    const qtyLabel = item.unit ? `${item.quantity} ${pdfSafeText(item.unit)}` : String(item.quantity);
    const amountLabel = pdfSafeCurrency(lineCalc ? lineCalc.net : 0, invoice.currency);
    const rateLabel = pdfSafeCurrency(item.rate, invoice.currency);

    if (hasAnyLineDiscount) {
      return [
        descText,
        qtyLabel,
        rateLabel,
        item.discountPercent > 0 ? `${item.discountPercent}%` : '-',
        amountLabel,
      ];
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
            font: 'helvetica',
            fontSize: 8,
            fontStyle: 'bold',
            cellPadding: { top: 6, bottom: 6, left: 4, right: 4 },
            lineColor: [226, 232, 240],
            lineWidth: { bottom: 1 },
          }
        : {
            fillColor: accent,
            textColor: [255, 255, 255],
            font: 'helvetica',
            fontSize: 8.5,
            fontStyle: 'bold',
            cellPadding: { top: 8, bottom: 8, left: 8, right: 8 },
          },
    bodyStyles: {
      font: 'helvetica',
      fontSize: 8.5,
      textColor: [30, 41, 59],
      overflow: 'linebreak',
      cellPadding: {
        top: 8,
        bottom: 8,
        left: invoice.template === 'minimal' ? 4 : 8,
        right: invoice.template === 'minimal' ? 4 : 8,
      },
      lineColor: [226, 232, 240],
    },
    alternateRowStyles: invoice.template === 'minimal' ? undefined : { fillColor: [248, 250, 252] },
    columnStyles: hasAnyLineDiscount
      ? {
          0: { cellWidth: contentWidth * 0.41 },
          1: { cellWidth: contentWidth * 0.13, halign: 'right' },
          2: { cellWidth: contentWidth * 0.17, halign: 'right' },
          3: { cellWidth: contentWidth * 0.11, halign: 'right' },
          4: { cellWidth: contentWidth * 0.18, halign: 'right', fontStyle: 'bold' },
        }
      : {
          0: { cellWidth: contentWidth * 0.48 },
          1: { cellWidth: contentWidth * 0.15, halign: 'right' },
          2: { cellWidth: contentWidth * 0.18, halign: 'right' },
          3: { cellWidth: contentWidth * 0.19, halign: 'right', fontStyle: 'bold' },
        },
  });

  const finalTableY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 60;
  let bottomY = finalTableY + 24;

  if (bottomY > pageHeight - 170) {
    doc.addPage();
    bottomY = 48;
  }

  // Totals block (right column, clean Helvetica figures, wrapped labels)
  const totalsWidth = 228;
  const totalsX = pageWidth - margin - totalsWidth;
  const totalLabelMaxWidth = 128;

  const drawTotalRow = (label: string, value: string, bold = false, highlight = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(bold ? 10 : 8.5);
    const labelLines: string[] = doc.splitTextToSize(pdfSafeText(label), totalLabelMaxWidth);
    const rowHeight = Math.max(18, labelLines.length * 12 + 6);

    if (highlight) {
      doc.setFillColor(244, 249, 247);
      doc.rect(totalsX - 10, bottomY - 13, totalsWidth + 18, rowHeight + 4, 'F');
    }

    doc.setTextColor(highlight ? accent[0] : 71, highlight ? accent[1] : 85, highlight ? accent[2] : 105);
    doc.text(labelLines, totalsX, bottomY);

    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setTextColor(highlight ? accent[0] : 17, highlight ? accent[1] : 24, highlight ? accent[2] : 39);
    doc.text(value, pageWidth - margin, bottomY, { align: 'right' });
    bottomY += rowHeight;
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
    drawTotalRow(
      invoice.shippingLabel || 'Additional fee',
      pdfSafeCurrency(totals.shippingAmount, invoice.currency)
    );
  }

  // Clean divider with breathing room above Total
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.75);
  doc.line(totalsX, bottomY - 10, pageWidth - margin, bottomY - 10);
  bottomY += 6;

  drawTotalRow('Total', pdfSafeCurrency(totals.grandTotal, invoice.currency), true);
  if (totals.amountPaid > 0) {
    drawTotalRow('Paid / Deposit', `-${pdfSafeCurrency(totals.amountPaid, invoice.currency)}`);
  }
  bottomY += 4;
  drawTotalRow('Balance Due', pdfSafeCurrency(totals.balanceDue, invoice.currency), true, true);

  // Payment details & QR code (left column with clear gap from totals)
  let leftY = finalTableY + 24;
  const maxLeftWidth = contentWidth - totalsWidth - 28;

  if (invoice.bankDetails.trim()) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('PAYMENT INSTRUCTIONS', margin, leftY);
    leftY += 12;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    const wrapped: string[] = doc.splitTextToSize(pdfSafeText(invoice.bankDetails.trim()), maxLeftWidth);
    doc.text(wrapped, margin, leftY);
    leftY += wrapped.length * 11 + 12;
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
        doc.setFontSize(8);
        doc.setTextColor(17, 24, 39);
        doc.text('Scan to pay online', margin + 64, leftY + 22);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(100, 116, 139);
        const linkLines: string[] = doc.splitTextToSize(
          pdfSafeText(invoice.paymentLink.trim()),
          Math.max(80, maxLeftWidth - 68)
        );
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
      const notesWrapped: string[] = doc.splitTextToSize(pdfSafeText(invoice.notes.trim()), contentWidth);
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
      const termsWrapped: string[] = doc.splitTextToSize(pdfSafeText(invoice.terms.trim()), contentWidth);
      doc.text(termsWrapped, margin, footerY);
    }
  }

  const safeFilename = (invoice.invoiceNumber || 'invoice').replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(`${safeFilename}.pdf`);
}
