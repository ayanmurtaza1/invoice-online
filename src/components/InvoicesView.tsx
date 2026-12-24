import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  FileDown,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type { CurrencyCode, Invoice, InvoiceStatus, PaymentRecord } from '../types/invoice';
import {
  calculateInvoiceTotals,
  computeDashboardMetrics,
  createId,
  formatCurrency,
  formatDateShort,
  getTodayIso,
  resolveInvoiceStatus,
} from '../utils/invoiceMath';
import { Modal } from './Modal';
import { StatusText } from './StatusText';

interface InvoicesViewProps {
  invoices: Invoice[];
  defaultCurrency: CurrencyCode;
  onNewInvoice: () => void;
  onEditInvoice: (invoice: Invoice) => void;
  onDuplicateInvoice: (invoice: Invoice) => void;
  onDeleteInvoice: (id: string) => void;
  onUpdateInvoice: (invoice: Invoice) => void;
  onDownloadPdf: (invoice: Invoice) => void;
  onExportCsv: () => void;
}

const FILTER_TABS: { id: 'all' | InvoiceStatus; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'draft', label: 'Draft' },
  { id: 'sent', label: 'Sent' },
  { id: 'partial', label: 'Partial' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'paid', label: 'Paid' },
];

export function InvoicesView({
  invoices,
  defaultCurrency,
  onNewInvoice,
  onEditInvoice,
  onDuplicateInvoice,
  onDeleteInvoice,
  onUpdateInvoice,
  onDownloadPdf,
  onExportCsv,
}: InvoicesViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | InvoiceStatus>('all');
  const [paymentModalInvId, setPaymentModalInvId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Invoice | null>(null);

  const [payAmount, setPayAmount] = useState('');
  const [payDate, setPayDate] = useState(getTodayIso());
  const [payMethod, setPayMethod] = useState('Bank transfer');
  const [payRef, setPayRef] = useState('');
  const [payError, setPayError] = useState('');

  const metrics = useMemo(
    () => computeDashboardMetrics(invoices, defaultCurrency),
    [invoices, defaultCurrency]
  );

  const enriched = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...invoices]
      .sort((a, b) => (b.issueDate || '').localeCompare(a.issueDate || ''))
      .map((invoice) => ({
        invoice,
        totals: calculateInvoiceTotals(invoice),
        status: resolveInvoiceStatus(invoice),
      }))
      .filter(({ invoice, status }) => {
        if (statusFilter !== 'all' && status !== statusFilter) return false;
        if (!q) return true;
        return (
          invoice.invoiceNumber.toLowerCase().includes(q) ||
          invoice.billTo.name.toLowerCase().includes(q) ||
          invoice.billTo.email.toLowerCase().includes(q) ||
          invoice.referenceNumber.toLowerCase().includes(q)
        );
      });
  }, [invoices, search, statusFilter]);

  const paymentTarget = useMemo(
    () => invoices.find((inv) => inv.id === paymentModalInvId) ?? null,
    [invoices, paymentModalInvId]
  );

  const openPaymentModal = (inv: Invoice) => {
    const totals = calculateInvoiceTotals(inv);
    setPaymentModalInvId(inv.id);
    setPayAmount(totals.balanceDue > 0 ? String(totals.balanceDue) : '');
    setPayDate(getTodayIso());
    setPayMethod('Bank transfer');
    setPayRef('');
    setPayError('');
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentTarget) return;
    const numeric = parseFloat(payAmount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setPayError('Enter a payment amount greater than 0.');
      return;
    }
    const record: PaymentRecord = {
      id: createId('pay'),
      date: payDate || getTodayIso(),
      amount: numeric,
      method: payMethod.trim() || 'Bank transfer',
      reference: payRef.trim(),
    };
    const updatedPayments = [...paymentTarget.payments, record];
    const nextCandidate: Invoice = {
      ...paymentTarget,
      payments: updatedPayments,
      updatedAt: new Date().toISOString(),
    };
    const nextTotals = calculateInvoiceTotals(nextCandidate);
    nextCandidate.status = nextTotals.balanceDue === 0 ? 'paid' : 'partial';
    onUpdateInvoice(nextCandidate);
    setPaymentModalInvId(null);
  };

  const handleRemovePayment = (paymentId: string) => {
    if (!paymentTarget) return;
    const remaining = paymentTarget.payments.filter((p) => p.id !== paymentId);
    const nextCandidate: Invoice = {
      ...paymentTarget,
      payments: remaining,
      updatedAt: new Date().toISOString(),
    };
    const nextTotals = calculateInvoiceTotals(nextCandidate);
    nextCandidate.status =
      nextTotals.balanceDue === 0 && nextTotals.amountPaid > 0
        ? 'paid'
        : nextTotals.amountPaid > 0
          ? 'partial'
          : 'sent';
    onUpdateInvoice(nextCandidate);
  };

  const handleMarkPaid = (inv: Invoice) => {
    const totals = calculateInvoiceTotals(inv);
    if (totals.balanceDue > 0) {
      const record: PaymentRecord = {
        id: createId('pay'),
        date: getTodayIso(),
        amount: totals.balanceDue,
        method: 'Marked paid',
        reference: '',
      };
      onUpdateInvoice({
        ...inv,
        status: 'paid',
        payments: [...inv.payments, record],
        updatedAt: new Date().toISOString(),
      });
    } else {
      onUpdateInvoice({
        ...inv,
        status: 'paid',
        updatedAt: new Date().toISOString(),
      });
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-8">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-display">Invoices</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track balances, record payments, and export records.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onNewInvoice}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0F4C3A] rounded-lg hover:bg-[#0B3A2C] transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            New Invoice
          </button>
        </div>
      </header>

      {/* KPI Summary Strip */}
      <section
        aria-label="Invoice totals"
        className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-xl bg-white divide-y lg:divide-y-0 lg:divide-x divide-slate-200 overflow-hidden"
      >
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Collected</p>
          <p className="mt-1.5 text-xl sm:text-2xl font-semibold font-mono text-slate-900 tabular-nums">
            {formatCurrency(metrics.totalCollected, defaultCurrency)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {metrics.counts.paid} paid
          </p>
        </div>
        <div className="p-5 border-l border-slate-200 lg:border-l-0">
          <p className="text-xs font-medium text-slate-500">Outstanding</p>
          <p className="mt-1.5 text-xl sm:text-2xl font-semibold font-mono text-slate-900 tabular-nums">
            {formatCurrency(metrics.totalOutstanding, defaultCurrency)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {metrics.counts.sent + metrics.counts.partial + metrics.counts.overdue} open
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Overdue</p>
          <p
            className={`mt-1.5 text-xl sm:text-2xl font-semibold font-mono tabular-nums ${
              metrics.totalOverdue > 0 ? 'text-red-700' : 'text-slate-900'
            }`}
          >
            {formatCurrency(metrics.totalOverdue, defaultCurrency)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {metrics.counts.overdue} past due
          </p>
        </div>
        <div className="p-5 border-l border-slate-200 lg:border-l-0">
          <p className="text-xs font-medium text-slate-500">Drafts</p>
          <p className="mt-1.5 text-xl sm:text-2xl font-semibold font-mono text-slate-900 tabular-nums">
            {formatCurrency(metrics.totalDraft, defaultCurrency)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {metrics.counts.draft} unsent
          </p>
        </div>
      </section>

      {metrics.mixedCurrencies && (
        <p className="text-xs text-slate-500 -mt-5">
          Note: Summary totals add invoice amounts directly without live FX conversion.
        </p>
      )}

      {/* Filters & Search */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-200/60 rounded-lg overflow-x-auto max-w-full">
            {FILTER_TABS.map((tab) => {
              const count = tab.id === 'all' ? invoices.length : metrics.counts[tab.id];
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search number, client, or PO..."
              aria-label="Search invoices"
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg placeholder:text-slate-400 focus:border-[#0F4C3A] focus:ring-2 focus:ring-[#0F4C3A]/15 focus:outline-none"
            />
          </div>
        </div>

        {/* Table (Desktop) & Cards (Mobile) */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {enriched.length === 0 ? (
            <div className="py-16 px-6 text-center space-y-3">
              <p className="text-sm font-medium text-slate-900">
                {invoices.length === 0 ? 'No invoices yet' : 'No matching invoices'}
              </p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {invoices.length === 0
                  ? 'Create your first invoice to start tracking client balances and payments.'
                  : 'Try clearing your search term or switching the status filter.'}
              </p>
              {invoices.length === 0 && (
                <button
                  type="button"
                  onClick={onNewInvoice}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0F4C3A] rounded-lg hover:bg-[#0B3A2C]"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Create First Invoice
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                      <th className="py-3 pl-5 pr-3">Invoice</th>
                      <th className="py-3 px-3">Client</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3">Due date</th>
                      <th className="py-3 px-3 text-right">Total</th>
                      <th className="py-3 px-3 text-right">Balance due</th>
                      <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {enriched.map(({ invoice, totals, status }) => (
                      <tr key={invoice.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 pl-5 pr-3 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onEditInvoice(invoice)}
                            className="font-mono text-xs font-semibold text-slate-900 hover:text-[#0F4C3A] hover:underline"
                          >
                            {invoice.invoiceNumber}
                          </button>
                          {invoice.referenceNumber && (
                            <span className="block font-mono text-[11px] text-slate-400">
                              {invoice.referenceNumber}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-3 max-w-[240px]">
                          <p className="text-sm font-medium text-slate-900 truncate">
                            {invoice.billTo.name || 'Unnamed client'}
                          </p>
                          <p className="text-xs text-slate-500 truncate">{invoice.billTo.email}</p>
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <StatusText status={status} />
                        </td>
                        <td className="py-3.5 px-3 font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                          {formatDateShort(invoice.dueDate)}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                          {formatCurrency(totals.grandTotal, invoice.currency)}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                          {formatCurrency(totals.balanceDue, invoice.currency)}
                        </td>
                        <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => onEditInvoice(invoice)}
                              aria-label={`Edit ${invoice.invoiceNumber}`}
                              title="Edit"
                              className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openPaymentModal(invoice)}
                              aria-label={`Record payment for ${invoice.invoiceNumber}`}
                              title="Payments"
                              className="p-1.5 rounded-md text-slate-500 hover:text-[#0F4C3A] hover:bg-[#EDF4F1] transition-colors"
                            >
                              <CreditCard className="w-3.5 h-3.5" />
                            </button>
                            {status !== 'paid' && (
                              <button
                                type="button"
                                onClick={() => handleMarkPaid(invoice)}
                                aria-label={`Mark ${invoice.invoiceNumber} as paid`}
                                title="Mark paid"
                                className="p-1.5 rounded-md text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onDownloadPdf(invoice)}
                              aria-label={`Download PDF for ${invoice.invoiceNumber}`}
                              title="Download PDF"
                              className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDuplicateInvoice(invoice)}
                              aria-label={`Duplicate ${invoice.invoiceNumber}`}
                              title="Duplicate"
                              className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(invoice)}
                              aria-label={`Delete ${invoice.invoiceNumber}`}
                              title="Delete"
                              className="p-1.5 rounded-md text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile card list */}
              <div className="md:hidden divide-y divide-slate-200">
                {enriched.map(({ invoice, totals, status }) => (
                  <div key={invoice.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onEditInvoice(invoice)}
                          className="font-mono text-xs font-semibold text-slate-900 hover:text-[#0F4C3A]"
                        >
                          {invoice.invoiceNumber}
                        </button>
                        <p className="text-sm font-medium text-slate-900 truncate mt-0.5">
                          {invoice.billTo.name || 'Unnamed client'}
                        </p>
                      </div>
                      <StatusText status={status} />
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-mono">
                        Due {formatDateShort(invoice.dueDate)}
                      </span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(totals.balanceDue, invoice.currency)} due
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-1 flex-wrap">
                      <button
                        type="button"
                        onClick={() => onEditInvoice(invoice)}
                        className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => openPaymentModal(invoice)}
                        className="px-3 py-1.5 text-xs font-medium text-[#0F4C3A] bg-[#EDF4F1] rounded-md"
                      >
                        Payment
                      </button>
                      <button
                        type="button"
                        onClick={() => onDownloadPdf(invoice)}
                        className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md"
                      >
                        PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(invoice)}
                        aria-label={`Delete ${invoice.invoiceNumber}`}
                        className="ml-auto p-1.5 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Record Payment Modal */}
      <Modal
        open={Boolean(paymentTarget)}
        title={paymentTarget ? `Payments — ${paymentTarget.invoiceNumber}` : 'Payments'}
        description={
          paymentTarget
            ? `Balance due: ${formatCurrency(
                calculateInvoiceTotals(paymentTarget).balanceDue,
                paymentTarget.currency
              )}`
            : undefined
        }
        onClose={() => setPaymentModalInvId(null)}
      >
        {paymentTarget && (
          <div className="space-y-6">
            {paymentTarget.payments.length > 0 && (
              <div>
                <p className="text-xs font-medium text-slate-500 mb-2">Recorded history</p>
                <ul className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                  {paymentTarget.payments.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900">
                          {p.method}
                          {p.reference ? ` · ${p.reference}` : ''}
                        </p>
                        <p className="text-slate-500 font-mono">{formatDateShort(p.date)}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                          {formatCurrency(p.amount, paymentTarget.currency)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemovePayment(p.id)}
                          aria-label={`Remove payment of ${p.amount}`}
                          className="p-1 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <form onSubmit={handleRecordPayment} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="pay-amount" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Amount ({paymentTarget.currency}) *
                  </label>
                  <input
                    id="pay-amount"
                    type="number"
                    min="0"
                    step="any"
                    value={payAmount}
                    onChange={(e) => {
                      setPayAmount(e.target.value);
                      setPayError('');
                    }}
                    className="w-full px-3 py-2 text-sm font-mono text-right bg-white border border-slate-200 rounded-lg focus:border-[#0F4C3A] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="pay-date" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Date
                  </label>
                  <input
                    id="pay-date"
                    type="date"
                    value={payDate}
                    onChange={(e) => setPayDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:border-[#0F4C3A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="pay-method" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Method
                  </label>
                  <select
                    id="pay-method"
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:border-[#0F4C3A] focus:outline-none"
                  >
                    <option value="Bank transfer">Bank transfer</option>
                    <option value="ACH Transfer">ACH Transfer</option>
                    <option value="Credit card">Credit card</option>
                    <option value="Cash">Cash</option>
                    <option value="Check">Check</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="pay-ref" className="block text-xs font-medium text-slate-600 mb-1.5">
                    Reference
                  </label>
                  <input
                    id="pay-ref"
                    type="text"
                    value={payRef}
                    onChange={(e) => setPayRef(e.target.value)}
                    placeholder="Transaction ID"
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg focus:border-[#0F4C3A] focus:outline-none"
                  />
                </div>
              </div>

              {payError && <p className="text-xs text-red-600">{payError}</p>}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPaymentModalInvId(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-[#0F4C3A] rounded-lg hover:bg-[#0B3A2C]"
                >
                  Record Payment
                </button>
              </div>
            </form>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        title="Delete invoice"
        description={
          deleteTarget
            ? `Permanently delete ${deleteTarget.invoiceNumber} for ${deleteTarget.billTo.name || 'this client'}? This cannot be undone.`
            : undefined
        }
        onClose={() => setDeleteTarget(null)}
        maxWidthClass="max-w-md"
      >
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setDeleteTarget(null)}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              if (deleteTarget) onDeleteInvoice(deleteTarget.id);
              setDeleteTarget(null);
            }}
            className="px-4 py-2 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
          >
            Delete Invoice
          </button>
        </div>
      </Modal>
    </div>
  );
}
