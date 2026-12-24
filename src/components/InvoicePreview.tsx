import { useEffect, useState } from 'react';
import type { Invoice } from '../types/invoice';
import {
  calculateInvoiceTotals,
  formatCurrency,
  formatDateShort,
  resolveInvoiceStatus,
} from '../utils/invoiceMath';
import { StatusText } from './StatusText';

interface InvoicePreviewProps {
  invoice: Invoice;
  id?: string;
}

export function InvoicePreview({ invoice, id }: InvoicePreviewProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const totals = calculateInvoiceTotals(invoice);
  const status = resolveInvoiceStatus(invoice);
  const hasAnyLineDiscount = invoice.items.some((item) => item.discountPercent > 0);
  const accent = invoice.accentColor || '#0F4C3A';

  useEffect(() => {
    let cancelled = false;
    const link = invoice.paymentLink.trim();
    if (!invoice.showQrCode || !link) {
      setQrDataUrl('');
      return;
    }
    import('qrcode')
      .then((mod) => {
        const api = mod.default ?? mod;
        return api.toDataURL(link, {
          width: 144,
          margin: 1,
          color: { dark: '#111827', light: '#FFFFFF' },
        });
      })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [invoice.showQrCode, invoice.paymentLink]);

  const isExecutive = invoice.template === 'executive';
  const isClassic = invoice.template === 'classic';
  const isMinimal = invoice.template === 'minimal';

  return (
    <article
      id={id}
      data-testid="invoice-preview"
      className="print-paper bg-white text-slate-900 rounded-lg paper-shadow overflow-hidden w-full max-w-[794px] mx-auto"
    >
      {isExecutive && (
        <div className="h-2 w-full" style={{ backgroundColor: accent }} aria-hidden="true" />
      )}

      <div className="p-7 sm:p-10 space-y-8">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div className="space-y-3 min-w-0">
            <div className="flex items-center gap-3.5">
              {invoice.logoDataUrl && (
                <img
                  src={invoice.logoDataUrl}
                  alt={`${invoice.from.name || 'Business'} logo`}
                  className="w-12 h-12 object-contain rounded shrink-0"
                  referrerPolicy="no-referrer"
                />
              )}
              <div className="min-w-0">
                <h2 className="text-xl font-bold tracking-tight text-slate-900 font-display break-words">
                  {invoice.from.name || 'Your Business Name'}
                </h2>
                {invoice.from.website && (
                  <p className="text-xs text-slate-500 mt-0.5 break-all">{invoice.from.website}</p>
                )}
              </div>
            </div>
            <div className="text-xs leading-relaxed text-slate-500 space-y-0.5">
              {invoice.from.address && (
                <p className="whitespace-pre-line">{invoice.from.address}</p>
              )}
              {(invoice.from.email || invoice.from.phone) && (
                <p className="flex flex-wrap gap-x-2">
                  {invoice.from.email && <span>{invoice.from.email}</span>}
                  {invoice.from.email && invoice.from.phone && <span aria-hidden="true">·</span>}
                  {invoice.from.phone && <span>{invoice.from.phone}</span>}
                </p>
              )}
              {invoice.from.taxId && (
                <p className="font-mono text-[11px] text-slate-500">
                  {invoice.from.taxIdLabel || 'Tax ID'}: {invoice.from.taxId}
                </p>
              )}
            </div>
          </div>

          <div className="sm:text-right shrink-0 space-y-2.5">
            <div>
              <p
                className={`font-display font-bold tracking-tight ${
                  isClassic ? 'text-3xl tracking-wide' : 'text-2xl'
                }`}
                style={{ color: isMinimal ? '#111827' : accent }}
              >
                Invoice
              </p>
              <p className="font-mono text-sm font-medium text-slate-700 mt-0.5 tabular-nums">
                {invoice.invoiceNumber || 'DRAFT'}
              </p>
            </div>
            <div className="flex sm:justify-end">
              <StatusText status={status} />
            </div>
            <dl className="text-xs space-y-1 pt-1">
              <div className="flex sm:justify-end gap-3">
                <dt className="text-slate-500 w-16 sm:w-auto shrink-0">Issued</dt>
                <dd className="font-mono text-slate-800 tabular-nums sm:w-24 sm:text-right">
                  {formatDateShort(invoice.issueDate)}
                </dd>
              </div>
              <div className="flex sm:justify-end gap-3">
                <dt className="text-slate-500 w-16 sm:w-auto shrink-0">Due date</dt>
                <dd className="font-mono font-medium text-slate-900 tabular-nums sm:w-24 sm:text-right">
                  {formatDateShort(invoice.dueDate)}
                </dd>
              </div>
              {invoice.referenceNumber && (
                <div className="flex sm:justify-end gap-3">
                  <dt className="text-slate-500 w-16 sm:w-auto shrink-0">Reference</dt>
                  <dd className="font-mono text-slate-800 tabular-nums sm:w-24 sm:text-right truncate">
                    {invoice.referenceNumber}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </header>

        {/* Divider */}
        <div
          className={isClassic ? 'border-t-2 border-b border-slate-900 h-1' : 'border-t border-slate-200'}
          style={isClassic ? { borderTopColor: accent } : undefined}
        />

        {/* Parties & Balance Due */}
        <section className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
          <div className={`${invoice.shipTo.trim() ? 'sm:col-span-4' : 'sm:col-span-7'} space-y-1.5 min-w-0`}>
            <p className="text-xs font-medium text-slate-500">Bill to</p>
            <p className="text-sm font-semibold text-slate-900 break-words">
              {invoice.billTo.name || 'Client name'}
            </p>
            {invoice.billTo.address && (
              <p className="text-xs leading-relaxed text-slate-600 whitespace-pre-line">
                {invoice.billTo.address}
              </p>
            )}
            {invoice.billTo.email && (
              <p className="text-xs text-slate-600 break-all">{invoice.billTo.email}</p>
            )}
            {invoice.billTo.phone && (
              <p className="text-xs text-slate-600">{invoice.billTo.phone}</p>
            )}
            {invoice.billTo.taxId && (
              <p className="font-mono text-[11px] text-slate-500">Tax ID: {invoice.billTo.taxId}</p>
            )}
          </div>

          {invoice.shipTo.trim() && (
            <div className="sm:col-span-4 space-y-1.5 min-w-0">
              <p className="text-xs font-medium text-slate-500">Ship to</p>
              <p className="text-xs leading-relaxed text-slate-600 whitespace-pre-line">
                {invoice.shipTo}
              </p>
            </div>
          )}

          <div
            className={`${invoice.shipTo.trim() ? 'sm:col-span-4' : 'sm:col-span-5'} sm:text-right rounded-md ${
              isExecutive ? 'p-4' : 'py-1'
            }`}
            style={isExecutive ? { backgroundColor: '#F8FAFC' } : undefined}
          >
            <p className="text-xs font-medium text-slate-500">
              {status === 'paid' ? 'Amount paid' : 'Balance due'}
            </p>
            <p
              className="font-mono text-2xl font-semibold tabular-nums mt-1 tracking-tight"
              style={{ color: isMinimal ? '#111827' : accent }}
            >
              {formatCurrency(status === 'paid' ? totals.grandTotal : totals.balanceDue, invoice.currency)}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5 font-mono">
              {invoice.currency}
              {invoice.taxMode === 'inclusive' && invoice.taxRate > 0 ? ' · Tax inclusive' : ''}
            </p>
          </div>
        </section>

        {/* Line Items Table */}
        <section className="overflow-x-auto">
          <table className={`w-full text-left border-collapse ${isClassic ? 'border border-slate-300' : ''}`}>
            <thead>
              <tr
                className={
                  isMinimal
                    ? 'border-b border-slate-300 text-slate-500'
                    : 'text-white'
                }
                style={!isMinimal ? { backgroundColor: accent } : undefined}
              >
                <th className={`py-2.5 text-xs font-medium ${isMinimal ? 'pl-0 pr-3' : 'px-3.5'}`}>
                  Description
                </th>
                <th className={`py-2.5 text-xs font-medium text-right whitespace-nowrap ${isMinimal ? 'px-3' : 'px-3.5'}`}>
                  Qty
                </th>
                <th className={`py-2.5 text-xs font-medium text-right whitespace-nowrap ${isMinimal ? 'px-3' : 'px-3.5'}`}>
                  Rate
                </th>
                {hasAnyLineDiscount && (
                  <th className={`py-2.5 text-xs font-medium text-right whitespace-nowrap ${isMinimal ? 'px-3' : 'px-3.5'}`}>
                    Disc.
                  </th>
                )}
                <th className={`py-2.5 text-xs font-medium text-right whitespace-nowrap ${isMinimal ? 'pl-3 pr-0' : 'px-3.5'}`}>
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.length === 0 ? (
                <tr>
                  <td
                    colSpan={hasAnyLineDiscount ? 5 : 4}
                    className="py-8 text-center text-xs text-slate-400 border-b border-slate-200"
                  >
                    No line items added yet.
                  </td>
                </tr>
              ) : (
                invoice.items.map((item, idx) => {
                  const lineCalc = totals.lines[idx];
                  return (
                    <tr
                      key={item.id}
                      className={`avoid-break align-top border-b border-slate-200 ${
                        isClassic && idx % 2 === 1 ? 'bg-slate-50/70' : ''
                      }`}
                    >
                      <td className={`py-3.5 text-sm ${isMinimal ? 'pl-0 pr-3' : 'px-3.5'}`}>
                        <p className="font-medium text-slate-900 break-words">
                          {item.description || 'Untitled item'}
                        </p>
                        {item.details.trim() && (
                          <p className="text-xs text-slate-500 mt-0.5 leading-relaxed whitespace-pre-line">
                            {item.details}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-slate-400 mt-1 font-mono">
                          {item.sku && <span>SKU {item.sku}</span>}
                          {item.sku && !item.taxable && invoice.taxRate > 0 && (
                            <span aria-hidden="true">·</span>
                          )}
                          {!item.taxable && invoice.taxRate > 0 && <span>Non-taxable</span>}
                        </div>
                      </td>
                      <td className={`py-3.5 text-xs text-right font-mono tabular-nums text-slate-700 whitespace-nowrap ${isMinimal ? 'px-3' : 'px-3.5'}`}>
                        {item.quantity}
                        {item.unit ? ` ${item.unit}` : ''}
                      </td>
                      <td className={`py-3.5 text-xs text-right font-mono tabular-nums text-slate-700 whitespace-nowrap ${isMinimal ? 'px-3' : 'px-3.5'}`}>
                        {formatCurrency(item.rate, invoice.currency)}
                      </td>
                      {hasAnyLineDiscount && (
                        <td className={`py-3.5 text-xs text-right font-mono tabular-nums text-slate-500 whitespace-nowrap ${isMinimal ? 'px-3' : 'px-3.5'}`}>
                          {item.discountPercent > 0 ? `${item.discountPercent}%` : '—'}
                        </td>
                      )}
                      <td className={`py-3.5 text-xs text-right font-mono font-medium tabular-nums text-slate-900 whitespace-nowrap ${isMinimal ? 'pl-3 pr-0' : 'px-3.5'}`}>
                        {formatCurrency(lineCalc ? lineCalc.net : 0, invoice.currency)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </section>

        {/* Bottom Split: Payment Info + Totals */}
        <section className="grid grid-cols-1 sm:grid-cols-12 gap-8 items-start avoid-break">
          <div className="sm:col-span-6 space-y-5 order-2 sm:order-1">
            {invoice.bankDetails.trim() && (
              <div>
                <p className="text-xs font-medium text-slate-500 mb-1.5">Payment instructions</p>
                <p className="text-xs leading-relaxed text-slate-700 whitespace-pre-line font-mono">
                  {invoice.bankDetails}
                </p>
              </div>
            )}

            {qrDataUrl && invoice.paymentLink.trim() && (
              <div className="flex items-center gap-3.5 pt-1">
                <img
                  src={qrDataUrl}
                  alt="Payment QR code"
                  className="w-16 h-16 border border-slate-200 rounded p-0.5 bg-white shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-900">Scan to pay online</p>
                  <p className="text-[11px] text-slate-500 break-all mt-0.5">
                    {invoice.paymentLink}
                  </p>
                </div>
              </div>
            )}

            {invoice.payments.length > 0 && (
              <div>
                <p className="text-xs font-medium text-slate-500 mb-1.5">Recorded payments</p>
                <ul className="space-y-1 text-xs text-slate-600">
                  {invoice.payments.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-2 font-mono">
                      <span className="truncate">
                        {formatDateShort(p.date)} · {p.method}
                        {p.reference ? ` (${p.reference})` : ''}
                      </span>
                      <span className="tabular-nums text-emerald-700 shrink-0">
                        -{formatCurrency(p.amount, invoice.currency)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="sm:col-span-6 order-1 sm:order-2">
            <dl className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Subtotal</dt>
                <dd className="font-mono tabular-nums text-slate-800">
                  {formatCurrency(totals.subtotal, invoice.currency)}
                </dd>
              </div>

              {totals.invoiceDiscountAmount > 0 && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-500">
                    Discount
                    {invoice.discountType === 'percent' ? ` (${invoice.discountValue}%)` : ''}
                  </dt>
                  <dd className="font-mono tabular-nums text-slate-800">
                    -{formatCurrency(totals.invoiceDiscountAmount, invoice.currency)}
                  </dd>
                </div>
              )}

              {(totals.taxTotal > 0 || invoice.taxRate > 0) && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-500">
                    {invoice.taxLabel || 'Tax'} ({invoice.taxRate}%
                    {invoice.taxMode === 'inclusive' ? ' incl.' : ''})
                  </dt>
                  <dd className="font-mono tabular-nums text-slate-800">
                    {formatCurrency(totals.taxTotal, invoice.currency)}
                  </dd>
                </div>
              )}

              {totals.shippingAmount > 0 && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-500">{invoice.shippingLabel || 'Additional fee'}</dt>
                  <dd className="font-mono tabular-nums text-slate-800">
                    {formatCurrency(totals.shippingAmount, invoice.currency)}
                  </dd>
                </div>
              )}

              <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between gap-4 text-sm font-semibold">
                <dt className="text-slate-900">Total</dt>
                <dd className="font-mono tabular-nums text-slate-900">
                  {formatCurrency(totals.grandTotal, invoice.currency)}
                </dd>
              </div>

              {totals.depositAmount > 0 && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-500 whitespace-nowrap">Deposit received</dt>
                  <dd className="font-mono tabular-nums text-emerald-700 whitespace-nowrap">
                    -{formatCurrency(totals.depositAmount, invoice.currency)}
                  </dd>
                </div>
              )}

              {totals.paymentsTotal > 0 && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-500 whitespace-nowrap">Payments applied</dt>
                  <dd className="font-mono tabular-nums text-emerald-700 whitespace-nowrap">
                    -{formatCurrency(totals.paymentsTotal, invoice.currency)}
                  </dd>
                </div>
              )}

              <div
                className="mt-2 pt-3 border-t border-slate-300 flex items-center justify-between gap-3 px-3 py-2.5 rounded-md bg-[#F8FAFC]"
              >
                <dt className="text-sm font-semibold text-slate-900 whitespace-nowrap">Balance due</dt>
                <dd
                  className="font-mono text-base font-bold tabular-nums whitespace-nowrap"
                  style={{ color: isMinimal ? '#111827' : accent }}
                >
                  {formatCurrency(totals.balanceDue, invoice.currency)}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Notes & Terms */}
        {(invoice.notes.trim() || invoice.terms.trim()) && (
          <footer className="pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs avoid-break">
            {invoice.notes.trim() && (
              <div className="space-y-1">
                <p className="font-medium text-slate-500">Notes</p>
                <p className="text-slate-700 leading-relaxed whitespace-pre-line">{invoice.notes}</p>
              </div>
            )}
            {invoice.terms.trim() && (
              <div className="space-y-1">
                <p className="font-medium text-slate-500">Terms &amp; conditions</p>
                <p className="text-slate-500 leading-relaxed whitespace-pre-line">{invoice.terms}</p>
              </div>
            )}
          </footer>
        )}
      </div>
    </article>
  );
}
