import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Building2,
  Calculator,
  ChevronDown,
  ChevronUp,
  Copy,
  CreditCard,
  Download,
  Eye,
  FileText,
  Mail,
  PanelLeftOpen,
  PencilLine,
  Pipette,
  Plus,
  Printer,
  ReceiptText,
  Save,
  Trash2,
  UserRound,
} from 'lucide-react';
import {
  ACCENT_SWATCHES,
  CURRENCIES,
  PAYMENT_TERMS,
  type CatalogItem,
  type Client,
  type CurrencyCode,
  type Invoice,
  type LineItem,
  type TaxMode,
  type TemplateId,
} from '../types/invoice';
import {
  addDaysIso,
  calculateInvoiceTotals,
  createEmptyLineItem,
  createId,
  formatCurrency,
  type InvoiceValidationErrors,
} from '../utils/invoiceMath';
import { SITE_CONFIG } from '../config/site';
import { AdSlot } from './AdSlot';
import { InvoicePreview } from './InvoicePreview';

interface InvoiceEditorProps {
  invoice: Invoice;
  clients: Client[];
  catalog: CatalogItem[];
  isSaved: boolean;
  isDirty: boolean;
  validationErrors: InvoiceValidationErrors;
  onChange: (updated: Invoice) => void;
  onSave: () => void;
  onDownloadPdf: () => void;
  onPrint: () => void;
  onDuplicate: () => void;
  onCopySummary: () => void;
  isExportingPdf: boolean;
  showSidebarToggle?: boolean;
  onShowSidebar?: () => void;
}

const TEMPLATES: { id: TemplateId; label: string }[] = [
  { id: 'executive', label: 'Executive' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'classic', label: 'Classic' },
];

const UNIT_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'None (number only)' },
  { value: 'hrs', label: 'hrs' },
  { value: 'unit', label: 'unit' },
  { value: 'fixed', label: 'fixed' },
  { value: 'day', label: 'day' },
  { value: 'month', label: 'month' },
  { value: 'item', label: 'item' },
];

const inputClass =
  'w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg placeholder:text-slate-400 focus:border-[#0F4C3A] focus:ring-2 focus:ring-[#0F4C3A]/15 focus:outline-none transition-colors';

const labelClass = 'block text-xs font-medium text-slate-600 mb-1.5';

const sectionCardClass =
  'rounded-xl border border-slate-200 bg-white overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]';

const sectionIconClass =
  'w-6 h-6 rounded-md bg-white text-[#0F4C3A] border border-[#DCE6E2] inline-flex items-center justify-center shrink-0';

const STATUS_DOT_COLOR: Record<Invoice['status'], string> = {
  draft: 'bg-slate-400',
  sent: 'bg-blue-600',
  partial: 'bg-amber-500',
  paid: 'bg-emerald-600',
};

function RequiredMark() {
  return (
    <span className="text-rose-600 font-semibold ml-0.5" aria-hidden="true">
      *
    </span>
  );
}

interface SectionHeaderProps {
  step: string;
  icon: React.ReactNode;
  title: string;
  right?: React.ReactNode;
}

function SectionHeader({ step, icon, title, right }: SectionHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 sm:px-5 py-3 bg-[#F8FAFC] border-b border-slate-200/80">
      <h2 className="inline-flex items-center gap-2.5 text-sm sm:text-[15px] font-bold tracking-tight text-slate-900 font-display min-w-0">
        <span className={sectionIconClass} aria-hidden="true">
          {icon}
        </span>
        <span className="font-mono text-[11px] font-medium text-slate-500 tabular-nums">
          {step}
        </span>
        <span className="truncate">{title}</span>
      </h2>
      {right && <div className="flex items-center gap-2.5 flex-wrap">{right}</div>}
    </div>
  );
}

export function InvoiceEditor({
  invoice,
  clients,
  catalog,
  isSaved,
  isDirty,
  validationErrors,
  onChange,
  onSave,
  onDownloadPdf,
  onPrint,
  onDuplicate,
  onCopySummary,
  isExportingPdf,
  showSidebarToggle = false,
  onShowSidebar,
}: InvoiceEditorProps) {
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const [showFromEdit, setShowFromEdit] = useState(() => !invoice.from.name.trim());
  const [showShipTo, setShowShipTo] = useState(Boolean(invoice.shipTo.trim()));
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [catalogChoice, setCatalogChoice] = useState<string>('');

  const switchTab = (tab: 'edit' | 'preview') => {
    setMobileTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totals = useMemo(() => calculateInvoiceTotals(invoice), [invoice]);

  const patch = (partial: Partial<Invoice>) => {
    onChange({ ...invoice, ...partial, updatedAt: new Date().toISOString() });
  };

  const patchFrom = (partial: Partial<Invoice['from']>) => {
    patch({ from: { ...invoice.from, ...partial } });
  };

  const patchBillTo = (partial: Partial<Invoice['billTo']>) => {
    patch({ billTo: { ...invoice.billTo, ...partial } });
  };

  const handleSelectClient = (clientId: string) => {
    if (!clientId) {
      patch({ clientId: null });
      return;
    }
    const client = clients.find((c) => c.id === clientId);
    if (!client) return;
    patch({
      clientId: client.id,
      billTo: {
        name: client.name,
        email: client.email,
        phone: client.phone,
        address: client.address,
        taxId: client.taxId,
      },
    });
  };

  const handleIssueDateChange = (newDate: string) => {
    patch({
      issueDate: newDate,
      dueDate: addDaysIso(newDate, invoice.paymentTermsDays),
    });
  };

  const handleTermsChange = (daysStr: string) => {
    const days = Number(daysStr);
    if (!Number.isFinite(days)) return;
    patch({
      paymentTermsDays: days,
      dueDate: addDaysIso(invoice.issueDate, days),
    });
  };

  const updateItem = (id: string, partial: Partial<LineItem>) => {
    patch({
      items: invoice.items.map((item) => (item.id === id ? { ...item, ...partial } : item)),
    });
  };

  const addBlankItem = () => {
    const newItem = createEmptyLineItem(invoice.taxRate > 0);
    patch({ items: [...invoice.items, newItem] });
  };

  const addCatalogItem = (catalogId: string) => {
    setCatalogChoice('');
    if (!catalogId) return;
    const found = catalog.find((c) => c.id === catalogId);
    if (!found) return;
    const newItem: LineItem = {
      id: createId('li'),
      description: found.name,
      details: found.description,
      sku: found.sku,
      unit: found.unit,
      quantity: 1,
      rate: found.rate,
      discountPercent: 0,
      taxable: found.taxable,
    };
    const isOnlyEmpty =
      invoice.items.length === 1 &&
      !invoice.items[0].description.trim() &&
      invoice.items[0].rate === 0;
    patch({ items: isOnlyEmpty ? [newItem] : [...invoice.items, newItem] });
  };

  const duplicateItem = (index: number) => {
    const src = invoice.items[index];
    if (!src) return;
    const copy: LineItem = { ...src, id: createId('li') };
    const next = [...invoice.items];
    next.splice(index + 1, 0, copy);
    patch({ items: next });
  };

  const removeItem = (id: string) => {
    patch({ items: invoice.items.filter((item) => item.id !== id) });
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= invoice.items.length) return;
    const next = [...invoice.items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    patch({ items: next });
  };

  const mailtoHref = useMemo(() => {
    const subject = encodeURIComponent(
      `Invoice ${invoice.invoiceNumber || ''} from ${invoice.from.name || 'Us'}`.trim()
    );
    const body = encodeURIComponent(
      `Hello ${invoice.billTo.name || ''},\n\nPlease find invoice ${invoice.invoiceNumber || ''} totaling ${formatCurrency(totals.grandTotal, invoice.currency)} (balance due: ${formatCurrency(totals.balanceDue, invoice.currency)}).\nDue date: ${invoice.dueDate}\n\n${invoice.paymentLink ? `Payment link: ${invoice.paymentLink}\n\n` : ''}Thank you,\n${invoice.from.name || ''}`
    );
    return `mailto:${encodeURIComponent(invoice.billTo.email || '')}?subject=${subject}&body=${body}`;
  }, [invoice, totals.balanceDue, totals.grandTotal]);

  const errorCount = Object.keys(validationErrors).length;
  const hasAdClient = Boolean(SITE_CONFIG.adsense.clientId.trim());
  const hasLeftAd = hasAdClient && Boolean(SITE_CONFIG.adsense.slots.editorLeft.trim());
  const hasRightAd = hasAdClient && Boolean(SITE_CONFIG.adsense.slots.editorRight.trim());

  return (
    <div className="flex flex-col min-h-screen lg:min-h-0">
      {/* Top Action Bar */}
      <header className="lg:sticky lg:top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 py-3 no-print">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            {showSidebarToggle && onShowSidebar && (
              <button
                type="button"
                onClick={onShowSidebar}
                aria-label="Show sidebar"
                title="Show sidebar"
                className="hidden lg:inline-flex p-1.5 -ml-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0"
              >
                <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 font-display truncate">
              {invoice.invoiceNumber || 'New Invoice'}
            </h1>
            {isDirty ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap shrink-0">
                <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" aria-hidden="true" />
                <span className="sm:hidden">Unsaved</span>
                <span className="hidden sm:inline">Unsaved changes</span>
              </span>
            ) : (
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-500 whitespace-nowrap shrink-0">
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    isSaved ? 'bg-emerald-500' : 'bg-slate-300'
                  }`}
                  aria-hidden="true"
                />
                {isSaved ? 'Saved' : 'Draft'}
              </span>
            )}
            <span className="hidden md:inline-flex items-center gap-1.5 pl-3 ml-0.5 border-l border-slate-200 text-xs whitespace-nowrap shrink-0">
              <span className="text-slate-500">Due</span>
              <span className="font-mono font-bold text-[#0F4C3A] tabular-nums">
                {formatCurrency(totals.balanceDue, invoice.currency)}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">
            <button
              type="button"
              onClick={onPrint}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              aria-label="Print invoice"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Print</span>
            </button>
            <button
              type="button"
              onClick={onDownloadPdf}
              disabled={isExportingPdf}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0F4C3A] bg-white border border-[#0F4C3A]/35 rounded-lg hover:bg-[#EDF4F1] hover:border-[#0F4C3A]/50 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isExportingPdf ? 'Exporting...' : 'PDF'}</span>
            </button>
            <button
              type="button"
              onClick={onSave}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0F4C3A] rounded-lg hover:bg-[#0B3A2C] active:scale-[0.99] transition-all whitespace-nowrap shrink-0"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isSaved ? 'Save Changes' : 'Save Invoice'}</span>
            </button>
          </div>
        </div>

        {/* Edit vs Live Preview Tab Switcher (all devices: mobile, tablet & desktop) */}
        <div
          role="tablist"
          aria-label="Editor view"
          className="flex items-center gap-1.5 p-1 mt-3 bg-slate-100 border border-slate-200/80 rounded-xl w-full max-w-sm"
        >
          <button
            id="editor-tab-edit"
            type="button"
            role="tab"
            aria-selected={mobileTab === 'edit'}
            aria-controls="editor-panel-edit"
            onClick={() => switchTab('edit')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
              mobileTab === 'edit'
                ? 'bg-white text-slate-900 border border-slate-200/80 shadow-sm'
                : 'text-slate-600 border border-transparent hover:text-slate-900'
            }`}
          >
            <PencilLine className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Edit Details</span>
          </button>
          <button
            id="editor-tab-preview"
            type="button"
            role="tab"
            aria-selected={mobileTab === 'preview'}
            aria-controls="editor-panel-preview"
            onClick={() => switchTab('preview')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold rounded-lg transition-all whitespace-nowrap tabular-nums cursor-pointer ${
              mobileTab === 'preview'
                ? 'bg-[#0F4C3A] text-white border border-[#0F4C3A] shadow-sm'
                : 'bg-[#EDF4F1] text-[#0F4C3A] border border-[#CFE2DA] hover:bg-[#DFECE7]'
            }`}
          >
            <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Live Preview</span>
            <span
              className={`font-mono text-[11px] ${
                mobileTab === 'preview' ? 'text-emerald-100' : 'text-[#0F4C3A]/85'
              }`}
            >
              · {formatCurrency(totals.balanceDue, invoice.currency)}
            </span>
          </button>
        </div>
      </header>

      {/* Main Workspace (single clean column toggled via Edit Details / Live Preview tabs) */}
      <div className="flex-1 min-h-0">
        {/* Form Editor */}
        <div
          id="editor-panel-edit"
          role="tabpanel"
          aria-labelledby="editor-tab-edit"
          className={`@container bg-[#F6F7F8] px-3 sm:px-6 py-4 sm:py-6 no-print ${
            mobileTab === 'preview' ? 'hidden' : 'block'
          }`}
        >
          <div
            data-editor-stage="true"
            className="flex items-start justify-center gap-4 @[1260px]:gap-6"
          >
            {hasLeftAd && (
              <div
                data-ad-rail="left"
                className="hidden @[1020px]:block w-[160px] @[1260px]:w-[200px] shrink-0 sticky top-20"
              >
                <AdSlot
                  slotId={SITE_CONFIG.adsense.slots.editorLeft}
                  format="vertical"
                  className="my-0"
                />
              </div>
            )}

            <div className="flex-1 min-w-0 max-w-3xl space-y-4 sm:space-y-5">
          {errorCount > 0 && (
            <div
              role="alert"
              className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 space-y-1"
            >
              <p className="font-semibold">Please fix the following before saving:</p>
              <ul className="list-disc pl-4 space-y-0.5">
                {Object.values(validationErrors).map((msg) => (
                  <li key={msg}>{msg}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Compact Appearance & Quick Actions Toolbar */}
          <section
            aria-label="Template, accent color, and quick actions"
            className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-medium text-slate-500 mb-1.5">Template</p>
                <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => patch({ template: tpl.id })}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        invoice.template === tpl.id
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] font-medium text-slate-500 mb-1.5">Accent color</p>
                <div className="flex items-center gap-2 py-0.5">
                  {ACCENT_SWATCHES.map((swatch) => {
                    const active = invoice.accentColor.toLowerCase() === swatch.hex.toLowerCase();
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        onClick={() => patch({ accentColor: swatch.hex })}
                        aria-label={`Set accent color to ${swatch.name}`}
                        aria-pressed={active}
                        className={`w-6 h-6 rounded-full transition-transform ${
                          active ? 'ring-2 ring-offset-2 ring-slate-900 scale-105' : 'hover:scale-110'
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                    );
                  })}
                  {(() => {
                    const isCustom = !ACCENT_SWATCHES.some(
                      (s) => s.hex.toLowerCase() === invoice.accentColor.toLowerCase()
                    );
                    return (
                      <label
                        title={`Custom color (${invoice.accentColor.toUpperCase()})`}
                        className={`relative w-6 h-6 rounded-full cursor-pointer inline-flex items-center justify-center transition-transform ${
                          isCustom
                            ? 'ring-2 ring-offset-2 ring-slate-900 scale-105'
                            : 'bg-white border border-dashed border-slate-400 text-slate-600 hover:border-slate-700 hover:text-slate-900 hover:scale-110'
                        }`}
                        style={isCustom ? { backgroundColor: invoice.accentColor } : undefined}
                      >
                        <input
                          type="color"
                          value={invoice.accentColor}
                          onChange={(e) => patch({ accentColor: e.target.value })}
                          aria-label="Choose custom accent color"
                          className="sr-only"
                        />
                        {!isCustom && <Pipette className="w-3 h-3" aria-hidden="true" />}
                      </label>
                    );
                  })()}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-slate-100">
              <button
                type="button"
                onClick={onDuplicate}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap"
              >
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                Duplicate
              </button>
              <button
                type="button"
                onClick={onCopySummary}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap"
              >
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                Copy summary
              </button>
              <a
                href={mailtoHref}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap"
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                Email client
              </a>
            </div>
          </section>

          {/* 01 · Invoice Metadata */}
          <section className={sectionCardClass}>
            <SectionHeader
              step="01"
              icon={<FileText className="w-3.5 h-3.5" />}
              title="Invoice details"
              right={
                <span className="hidden sm:inline text-[11px] text-slate-500">
                  <span className="text-rose-600 font-semibold">*</span> required
                </span>
              }
            />
            <div className="p-4 sm:p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="inv-number" className={labelClass}>
                  Invoice number
                  <RequiredMark />
                </label>
                <input
                  id="inv-number"
                  type="text"
                  value={invoice.invoiceNumber}
                  onChange={(e) => patch({ invoiceNumber: e.target.value })}
                  className={`${inputClass} font-mono`}
                  placeholder="INV-2046"
                />
                {validationErrors.invoiceNumber && (
                  <p className="mt-1 text-xs text-red-600">{validationErrors.invoiceNumber}</p>
                )}
              </div>

              <div>
                <label htmlFor="inv-ref" className={labelClass}>
                  PO / Reference
                </label>
                <input
                  id="inv-ref"
                  type="text"
                  value={invoice.referenceNumber}
                  onChange={(e) => patch({ referenceNumber: e.target.value })}
                  className={`${inputClass} font-mono`}
                  placeholder="Optional"
                />
              </div>

              <div>
                <label htmlFor="inv-status" className="flex items-center gap-1.5 text-xs font-medium text-slate-600 mb-1.5">
                  Status
                  <span
                    className={`w-2 h-2 rounded-full ${STATUS_DOT_COLOR[invoice.status]}`}
                    aria-hidden="true"
                  />
                </label>
                <select
                  id="inv-status"
                  value={invoice.status}
                  onChange={(e) => patch({ status: e.target.value as Invoice['status'] })}
                  className={inputClass}
                >
                  <option value="draft">Draft</option>
                  <option value="sent">Sent</option>
                  <option value="partial">Partial</option>
                  <option value="paid">Paid</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="inv-currency" className={labelClass}>
                  Currency
                </label>
                <select
                  id="inv-currency"
                  value={invoice.currency}
                  onChange={(e) => patch({ currency: e.target.value as CurrencyCode })}
                  className={inputClass}
                >
                  {Object.values(CURRENCIES).map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} ({c.symbol})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="inv-terms" className={labelClass}>
                  Payment terms
                </label>
                <select
                  id="inv-terms"
                  value={String(invoice.paymentTermsDays)}
                  onChange={(e) => handleTermsChange(e.target.value)}
                  className={inputClass}
                >
                  {PAYMENT_TERMS.map((t) => (
                    <option key={t.id} value={t.days}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="inv-issue-date" className={labelClass}>
                  Issue date
                  <RequiredMark />
                </label>
                <input
                  id="inv-issue-date"
                  type="date"
                  value={invoice.issueDate}
                  onChange={(e) => handleIssueDateChange(e.target.value)}
                  className={`${inputClass} font-mono text-xs`}
                />
              </div>

              <div>
                <label htmlFor="inv-due-date" className={labelClass}>
                  Due date
                  <RequiredMark />
                </label>
                <input
                  id="inv-due-date"
                  type="date"
                  value={invoice.dueDate}
                  onChange={(e) => patch({ dueDate: e.target.value })}
                  className={`${inputClass} font-mono text-xs`}
                />
                {validationErrors.dueDate && (
                  <p className="mt-1 text-xs text-red-600">{validationErrors.dueDate}</p>
                )}
              </div>
            </div>
            </div>
          </section>

          {/* 02 · From & Bill To */}
          <section className={sectionCardClass}>
            <SectionHeader
              step="02"
              icon={<UserRound className="w-3.5 h-3.5" />}
              title="From & Bill to"
            />
            <div className="p-4 sm:p-5 space-y-4">
              {/* Sender sub-card */}
              <div className="rounded-lg border border-slate-200/90 bg-[#F9FBFA] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                    <Building2 className="w-3.5 h-3.5 text-[#0F4C3A]" aria-hidden="true" />
                    From (Your business)
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowFromEdit((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F4C3A] hover:underline whitespace-nowrap"
                  >
                    {showFromEdit ? 'Done editing' : 'Edit sender'}
                    {showFromEdit ? (
                      <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {!showFromEdit ? (
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    <span className="font-semibold text-slate-900">
                      {invoice.from.name || 'No business name set'}
                    </span>
                    {invoice.from.email ? ` · ${invoice.from.email}` : ''}
                    {invoice.from.taxId
                      ? ` · ${invoice.from.taxIdLabel || 'Tax ID'}: ${invoice.from.taxId}`
                      : ''}
                  </p>
                ) : (
                  <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="from-name" className={labelClass}>
                      Business name
                      <RequiredMark />
                    </label>
                    <input
                      id="from-name"
                      type="text"
                      value={invoice.from.name}
                      onChange={(e) => patchFrom({ name: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="from-email" className={labelClass}>
                      Email
                    </label>
                    <input
                      id="from-email"
                      type="email"
                      value={invoice.from.email}
                      onChange={(e) => patchFrom({ email: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="from-phone" className={labelClass}>
                      Phone
                    </label>
                    <input
                      id="from-phone"
                      type="text"
                      value={invoice.from.phone}
                      onChange={(e) => patchFrom({ phone: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="from-taxid" className={labelClass}>
                      {invoice.from.taxIdLabel || 'Tax ID'}
                    </label>
                    <input
                      id="from-taxid"
                      type="text"
                      value={invoice.from.taxId}
                      onChange={(e) => patchFrom({ taxId: e.target.value })}
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="from-address" className={labelClass}>
                      Address
                    </label>
                    <textarea
                      id="from-address"
                      rows={2}
                      value={invoice.from.address}
                      onChange={(e) => patchFrom({ address: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                </div>
              )}
              </div>

              {/* Client sub-card */}
              <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                    <UserRound className="w-3.5 h-3.5 text-[#0F4C3A]" aria-hidden="true" />
                    Bill to (Client)
                  </h3>
                  <div className="flex items-center gap-2">
                    <label htmlFor="select-saved-client" className="sr-only">
                      Choose saved client
                    </label>
                    <select
                      id="select-saved-client"
                      value={invoice.clientId ?? ''}
                      onChange={(e) => handleSelectClient(e.target.value)}
                      className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:border-[#0F4C3A] focus:outline-none"
                    >
                      <option value="">Choose saved client...</option>
                      {clients.map((client) => (
                        <option key={client.id} value={client.id}>
                          {client.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="billto-name" className={labelClass}>
                    Client name
                    <RequiredMark />
                  </label>
                  <input
                    id="billto-name"
                    type="text"
                    value={invoice.billTo.name}
                    onChange={(e) => patchBillTo({ name: e.target.value })}
                    className={inputClass}
                    placeholder="Acme Corporation"
                  />
                  {validationErrors.billToName && (
                    <p className="mt-1 text-xs text-red-600">{validationErrors.billToName}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="billto-email" className={labelClass}>
                    Client email
                  </label>
                  <input
                    id="billto-email"
                    type="email"
                    value={invoice.billTo.email}
                    onChange={(e) => patchBillTo({ email: e.target.value })}
                    className={inputClass}
                    placeholder="billing@client.com"
                  />
                  {validationErrors.billToEmail && (
                    <p className="mt-1 text-xs text-red-600">{validationErrors.billToEmail}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="billto-phone" className={labelClass}>
                    Phone
                  </label>
                  <input
                    id="billto-phone"
                    type="text"
                    value={invoice.billTo.phone}
                    onChange={(e) => patchBillTo({ phone: e.target.value })}
                    className={inputClass}
                    placeholder="Optional"
                  />
                </div>
                <div>
                  <label htmlFor="billto-taxid" className={labelClass}>
                    Tax ID / VAT
                  </label>
                  <input
                    id="billto-taxid"
                    type="text"
                    value={invoice.billTo.taxId}
                    onChange={(e) => patchBillTo({ taxId: e.target.value })}
                    className={`${inputClass} font-mono`}
                    placeholder="Optional"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="billto-address" className={labelClass}>
                    Billing address
                  </label>
                  <textarea
                    id="billto-address"
                    rows={2}
                    value={invoice.billTo.address}
                    onChange={(e) => patchBillTo({ address: e.target.value })}
                    className={inputClass}
                    placeholder="Street, city, postal code, country"
                  />
                </div>
              </div>

              <div>
                {!showShipTo ? (
                  <button
                    type="button"
                    onClick={() => setShowShipTo(true)}
                    className="text-xs font-medium text-slate-600 hover:text-[#0F4C3A] transition-colors"
                  >
                    + Add shipping address
                  </button>
                ) : (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="shipto-address" className="text-xs font-medium text-slate-600">
                        Ship to address
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          patch({ shipTo: '' });
                          setShowShipTo(false);
                        }}
                        className="text-xs text-slate-500 hover:text-red-600"
                      >
                        Remove
                      </button>
                    </div>
                    <textarea
                      id="shipto-address"
                      rows={2}
                      value={invoice.shipTo}
                      onChange={(e) => patch({ shipTo: e.target.value })}
                      className={inputClass}
                      placeholder="Delivery location or recipient"
                    />
                  </div>
                )}
              </div>
            </div>
            </div>
          </section>

          {/* 03 · Line Items */}
          <section className={sectionCardClass}>
            <SectionHeader
              step="03"
              icon={<ReceiptText className="w-3.5 h-3.5" />}
              title="Line items"
              right={
                <>
                  <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                    {invoice.items.length} {invoice.items.length === 1 ? 'item' : 'items'} ·{' '}
                    <span className="font-semibold text-slate-900">
                      {formatCurrency(totals.subtotal, invoice.currency)}
                    </span>
                  </span>
                  {catalog.length > 0 && (
                    <div>
                      <label htmlFor="add-catalog-item" className="sr-only">
                        Add item from catalog
                      </label>
                      <select
                        id="add-catalog-item"
                        value={catalogChoice}
                        onChange={(e) => addCatalogItem(e.target.value)}
                        className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg focus:border-[#0F4C3A] focus:outline-none"
                      >
                        <option value="">Insert from catalog...</option>
                        {catalog.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} — {formatCurrency(c.rate, invoice.currency)}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </>
              }
            />

            <div className="p-4 sm:p-5 space-y-3.5">
              {validationErrors.items && (
                <p className="text-xs text-red-600">{validationErrors.items}</p>
              )}

              {invoice.items.length > 0 && (
                <div className="hidden sm:grid grid-cols-12 gap-2.5 text-[11px] font-medium text-slate-500 px-3.5 pb-0.5">
                  <span className="col-span-5">Description</span>
                  <span className="col-span-2 text-right">Qty</span>
                  <span className="col-span-3 text-right">Rate</span>
                  <span className="col-span-2 text-right">Amount</span>
                </div>
              )}

              <div className="space-y-3">
                {invoice.items.length === 0 ? (
                  <div className="py-8 text-center text-sm text-slate-500 rounded-lg border border-dashed border-slate-200 bg-slate-50/60">
                    No line items yet. Add one below or insert from your catalog.
                  </div>
                ) : (
                  invoice.items.map((item, idx) => {
                    const lineCalc = totals.lines[idx];
                    const isExpanded = expandedItemId === item.id;
                    return (
                      <div
                        key={item.id}
                        className="rounded-lg border border-slate-200 bg-[#FCFDFD] p-3.5 space-y-3 focus-within:border-[#0F4C3A]/45 focus-within:bg-white transition-colors"
                      >
                        <div className="grid grid-cols-12 gap-2.5 items-start">
                        <div className="col-span-12 sm:col-span-5">
                          <label htmlFor={`item-desc-${item.id}`} className="block sm:sr-only text-[11px] text-slate-500 mb-1">
                            Item {idx + 1} description
                          </label>
                          <input
                            id={`item-desc-${item.id}`}
                            type="text"
                            value={item.description}
                            onChange={(e) => updateItem(item.id, { description: e.target.value })}
                            placeholder="Service or product description"
                            className={inputClass}
                          />
                        </div>

                        <div className="col-span-3 sm:col-span-2">
                          <label htmlFor={`item-qty-${item.id}`} className="block sm:sr-only text-[11px] text-slate-500 mb-1 whitespace-nowrap">
                            Qty<span className="sr-only"> (item {idx + 1})</span>
                          </label>
                          <input
                            id={`item-qty-${item.id}`}
                            type="number"
                            min="0"
                            step="any"
                            value={item.quantity}
                            onChange={(e) =>
                              updateItem(item.id, { quantity: parseFloat(e.target.value) || 0 })
                            }
                            className={`${inputClass} font-mono text-right tabular-nums px-2 sm:px-2.5`}
                          />
                        </div>

                        <div className="col-span-4 sm:col-span-3">
                          <label htmlFor={`item-rate-${item.id}`} className="block sm:sr-only text-[11px] text-slate-500 mb-1 whitespace-nowrap">
                            Rate<span className="sr-only"> (item {idx + 1})</span>
                          </label>
                          <input
                            id={`item-rate-${item.id}`}
                            type="number"
                            min="0"
                            step="any"
                            value={item.rate}
                            onChange={(e) =>
                              updateItem(item.id, { rate: parseFloat(e.target.value) || 0 })
                            }
                            className={`${inputClass} font-mono text-right tabular-nums px-2 sm:px-2.5`}
                          />
                        </div>

                        <div className="col-span-5 sm:col-span-2 text-right">
                          <span className="block sm:sr-only text-[11px] text-slate-500 mb-1">
                            Amount
                          </span>
                          <div className="pt-1.5 sm:pt-2 font-mono text-sm font-bold text-slate-900 tabular-nums whitespace-nowrap">
                            {formatCurrency(lineCalc ? lineCalc.net : 0, invoice.currency)}
                          </div>
                        </div>
                      </div>

                      {/* Item Controls Row */}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setExpandedItemId(isExpanded ? null : item.id)}
                            className="text-slate-500 hover:text-slate-900 font-medium transition-colors"
                          >
                            {isExpanded ? 'Hide options' : 'Details, SKU & discount'}
                          </button>
                          <label className="inline-flex items-center gap-1.5 text-slate-600 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={item.taxable}
                              onChange={(e) => updateItem(item.id, { taxable: e.target.checked })}
                              className="rounded border-slate-300 text-[#0F4C3A] focus:ring-[#0F4C3A]"
                            />
                            Taxable
                          </label>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveItem(idx, -1)}
                            disabled={idx === 0}
                            aria-label={`Move item ${idx + 1} up`}
                            className="p-1.5 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 transition-colors"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveItem(idx, 1)}
                            disabled={idx === invoice.items.length - 1}
                            aria-label={`Move item ${idx + 1} down`}
                            className="p-1.5 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 transition-colors"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => duplicateItem(idx)}
                            aria-label={`Duplicate item ${idx + 1}`}
                            className="p-1.5 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            aria-label={`Remove item ${idx + 1}`}
                            className="p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-200/80">
                          <div className="sm:col-span-3">
                            <label htmlFor={`item-details-${item.id}`} className={labelClass}>
                              Extended notes
                            </label>
                            <textarea
                              id={`item-details-${item.id}`}
                              rows={2}
                              value={item.details}
                              onChange={(e) => updateItem(item.id, { details: e.target.value })}
                              placeholder="Optional deliverables or breakdown"
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label htmlFor={`item-sku-${item.id}`} className={labelClass}>
                              SKU / Code
                            </label>
                            <input
                              id={`item-sku-${item.id}`}
                              type="text"
                              value={item.sku}
                              onChange={(e) => updateItem(item.id, { sku: e.target.value })}
                              placeholder="Optional"
                              className={`${inputClass} font-mono`}
                            />
                          </div>
                          <div>
                            <label htmlFor={`item-unit-${item.id}`} className={labelClass}>
                              Unit
                            </label>
                            <select
                              id={`item-unit-${item.id}`}
                              value={item.unit}
                              onChange={(e) => updateItem(item.id, { unit: e.target.value })}
                              className={inputClass}
                            >
                              {UNIT_OPTIONS.map((u) => (
                                <option key={u.value || 'none'} value={u.value}>
                                  {u.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label htmlFor={`item-disc-${item.id}`} className={labelClass}>
                              Line discount (%)
                            </label>
                            <input
                              id={`item-disc-${item.id}`}
                              type="number"
                              min="0"
                              max="100"
                              step="any"
                              value={item.discountPercent}
                              onChange={(e) =>
                                updateItem(item.id, {
                                  discountPercent: parseFloat(e.target.value) || 0,
                                })
                              }
                              className={`${inputClass} font-mono text-right tabular-nums`}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

              <button
                type="button"
                onClick={addBlankItem}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 text-xs font-semibold text-[#0F4C3A] bg-[#EDF4F1] border border-[#CFE2DA] hover:bg-[#DFECE7] rounded-lg transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add line item
              </button>
            </div>
          </section>

          {/* 04 · Discounts, Tax, Fees & Deposit */}
          <section className={sectionCardClass}>
            <SectionHeader
              step="04"
              icon={<Calculator className="w-3.5 h-3.5" />}
              title="Taxes, discounts & totals"
            />
            <div className="p-4 sm:p-5 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 min-h-[24px] mb-1.5">
                  <label htmlFor="inv-discount-val" className="text-xs font-medium text-slate-600">
                    Discount {invoice.discountType === 'percent' ? '(%)' : `(${invoice.currency})`}
                  </label>
                  <div
                    className="inline-flex items-center p-0.5 bg-slate-100 rounded-md"
                    role="group"
                    aria-label="Discount type"
                  >
                    <button
                      type="button"
                      onClick={() => patch({ discountType: 'fixed' })}
                      aria-pressed={invoice.discountType === 'fixed'}
                      className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                        invoice.discountType === 'fixed'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      {CURRENCIES[invoice.currency].symbol}
                    </button>
                    <button
                      type="button"
                      onClick={() => patch({ discountType: 'percent' })}
                      aria-pressed={invoice.discountType === 'percent'}
                      className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                        invoice.discountType === 'percent'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      %
                    </button>
                  </div>
                </div>
                <input
                  id="inv-discount-val"
                  type="number"
                  min="0"
                  max={invoice.discountType === 'percent' ? 100 : undefined}
                  step="any"
                  value={invoice.discountValue}
                  onChange={(e) =>
                    patch({ discountValue: Math.max(0, parseFloat(e.target.value) || 0) })
                  }
                  className={`${inputClass} font-mono text-right tabular-nums`}
                  placeholder="0"
                />
                {invoice.discountType === 'fixed' && invoice.discountValue > totals.subtotal && (
                  <p className="mt-1 text-[11px] text-amber-700">
                    Capped at subtotal ({formatCurrency(totals.subtotal, invoice.currency)}).
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center min-h-[24px] mb-1.5">
                  <label htmlFor="inv-tax-rate" className="text-xs font-medium text-slate-600">
                    Tax rate (%)
                  </label>
                </div>
                <div className="flex">
                  <input
                    id="inv-tax-rate"
                    type="number"
                    min="0"
                    max="100"
                    step="any"
                    value={invoice.taxRate}
                    onChange={(e) =>
                      patch({ taxRate: Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)) })
                    }
                    className={`${inputClass} rounded-r-none font-mono text-right tabular-nums`}
                    placeholder="0"
                  />
                  <select
                    aria-label="Tax calculation mode"
                    value={invoice.taxMode}
                    onChange={(e) => patch({ taxMode: e.target.value as TaxMode })}
                    className="px-2.5 py-2 text-xs font-medium bg-slate-50 border border-l-0 border-slate-200 rounded-r-lg text-slate-700 focus:outline-none"
                  >
                    <option value="exclusive">Excl.</option>
                    <option value="inclusive">Incl.</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="inv-tax-label" className={labelClass}>
                  Tax label
                </label>
                <input
                  id="inv-tax-label"
                  type="text"
                  value={invoice.taxLabel}
                  onChange={(e) => patch({ taxLabel: e.target.value })}
                  placeholder="VAT / GST / Sales Tax"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="inv-shipping" className={labelClass}>
                  Shipping / additional fee
                </label>
                <input
                  id="inv-shipping"
                  type="number"
                  min="0"
                  step="any"
                  value={invoice.shippingAmount}
                  onChange={(e) =>
                    patch({ shippingAmount: Math.max(0, parseFloat(e.target.value) || 0) })
                  }
                  className={`${inputClass} font-mono text-right tabular-nums`}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="inv-deposit" className={labelClass}>
                  Deposit already received
                </label>
                <input
                  id="inv-deposit"
                  type="number"
                  min="0"
                  step="any"
                  value={invoice.depositAmount}
                  onChange={(e) =>
                    patch({ depositAmount: Math.max(0, parseFloat(e.target.value) || 0) })
                  }
                  className={`${inputClass} font-mono text-right tabular-nums`}
                />
              </div>
            </div>

            {/* Live Calculation Breakdown */}
            <dl
              data-testid="editor-totals-breakdown"
              className="rounded-lg bg-[#F8FAFC] border border-slate-200/90 p-4 space-y-2 text-sm"
            >
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Subtotal</dt>
                <dd className="font-mono tabular-nums text-slate-900">
                  {formatCurrency(totals.subtotal, invoice.currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">
                  Discount
                  {invoice.discountType === 'percent' && invoice.discountValue > 0
                    ? ` (${invoice.discountValue}%)`
                    : ''}
                </dt>
                <dd className="font-mono tabular-nums text-slate-900">
                  {totals.invoiceDiscountAmount > 0 ? '-' : ''}
                  {formatCurrency(totals.invoiceDiscountAmount, invoice.currency)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">
                  {invoice.taxLabel || 'Tax'} ({invoice.taxRate}%
                  {invoice.taxMode === 'inclusive' ? ' incl.' : ''})
                </dt>
                <dd className="font-mono tabular-nums text-slate-900">
                  {formatCurrency(totals.taxTotal, invoice.currency)}
                </dd>
              </div>
              {totals.shippingAmount > 0 && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-slate-500">{invoice.shippingLabel || 'Additional fee'}</dt>
                  <dd className="font-mono tabular-nums text-slate-900">
                    {formatCurrency(totals.shippingAmount, invoice.currency)}
                  </dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-4 pt-3 border-t border-slate-200 text-[15px] font-bold">
                <dt className="text-slate-900">Final total</dt>
                <dd className="font-mono tabular-nums text-slate-900">
                  {formatCurrency(totals.grandTotal, invoice.currency)}
                </dd>
              </div>
              {totals.amountPaid > 0 && (
                <div className="flex items-center justify-between gap-4 text-xs">
                  <dt className="text-slate-500">Paid / deposit</dt>
                  <dd className="font-mono tabular-nums font-medium text-emerald-700">
                    -{formatCurrency(totals.amountPaid, invoice.currency)}
                  </dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-4 px-4 py-3.5 rounded-xl bg-[#F4F9F7] border border-[#CFE2DA]">
                <dt className="text-sm font-bold text-slate-900">Balance due</dt>
                <dd className="font-mono text-lg sm:text-xl font-bold tabular-nums text-[#0F4C3A]">
                  {formatCurrency(totals.balanceDue, invoice.currency)}
                </dd>
              </div>
              </dl>
            </div>
          </section>

          {/* 05 · Payment Instructions & Notes */}
          <section className={sectionCardClass}>
            <SectionHeader
              step="05"
              icon={<CreditCard className="w-3.5 h-3.5" />}
              title="Payment & notes"
            />
            <div className="p-4 sm:p-5 space-y-4">
              <div>
                <label htmlFor="inv-bank" className={labelClass}>
                Bank / transfer details
              </label>
              <textarea
                id="inv-bank"
                rows={3}
                value={invoice.bankDetails}
                onChange={(e) => patch({ bankDetails: e.target.value })}
                className={`${inputClass} font-mono text-xs`}
                placeholder="Bank name, routing/IBAN, account number"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="inv-paylink" className="text-xs font-medium text-slate-600">
                  Online payment link
                </label>
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={invoice.showQrCode}
                    onChange={(e) => patch({ showQrCode: e.target.checked })}
                    className="rounded border-slate-300 text-[#0F4C3A] focus:ring-[#0F4C3A]"
                  />
                  Show QR code
                </label>
              </div>
              <input
                id="inv-paylink"
                type="url"
                value={invoice.paymentLink}
                onChange={(e) => patch({ paymentLink: e.target.value })}
                placeholder="https://pay.yourbusiness.com/..."
                className={inputClass}
              />
            </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inv-notes" className={labelClass}>
                    Notes to client
                  </label>
                  <textarea
                    id="inv-notes"
                    rows={2}
                    value={invoice.notes}
                    onChange={(e) => patch({ notes: e.target.value })}
                    className={inputClass}
                    placeholder="Thank you for your business."
                  />
                </div>

                <div>
                  <label htmlFor="inv-terms-text" className={labelClass}>
                    Terms &amp; conditions
                  </label>
                  <textarea
                    id="inv-terms-text"
                    rows={2}
                    value={invoice.terms}
                    onChange={(e) => patch({ terms: e.target.value })}
                    className={inputClass}
                    placeholder="Payment window, late fees, return policy..."
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Bottom Action Bar right after Section 05 */}
          <section
            aria-label="Finish and export invoice"
            className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-center justify-between sm:block gap-3">
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Balance due
              </p>
              <p className="font-mono text-base sm:text-lg font-bold text-[#0F4C3A] tabular-nums">
                {formatCurrency(totals.balanceDue, invoice.currency)}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => switchTab('preview')}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 text-xs font-semibold text-[#0F4C3A] bg-[#EDF4F1] border border-[#CFE2DA] rounded-lg hover:bg-[#DFECE7] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Live Preview</span>
              </button>
              <button
                type="button"
                onClick={onPrint}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Print</span>
              </button>
              <button
                type="button"
                onClick={onDownloadPdf}
                disabled={isExportingPdf}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 text-xs font-semibold text-[#0F4C3A] bg-white border border-[#0F4C3A]/35 rounded-lg hover:bg-[#EDF4F1] hover:border-[#0F4C3A]/50 disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{isExportingPdf ? 'Exporting...' : 'PDF'}</span>
              </button>
              <button
                type="button"
                onClick={onSave}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 text-xs font-semibold text-white bg-[#0F4C3A] rounded-lg hover:bg-[#0B3A2C] active:scale-[0.99] transition-all whitespace-nowrap cursor-pointer"
              >
                <Save className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{isSaved ? 'Save Changes' : 'Save Invoice'}</span>
              </button>
            </div>
          </section>
            </div>

            {hasRightAd && (
              <div
                data-ad-rail="right"
                className="hidden @[1020px]:block w-[160px] @[1260px]:w-[200px] shrink-0 sticky top-20"
              >
                <AdSlot
                  slotId={SITE_CONFIG.adsense.slots.editorRight}
                  format="vertical"
                  className="my-0"
                />
              </div>
            )}
          </div>
        </div>

        {/* Live Paper Preview (always available for print) */}
        <div
          id="editor-panel-preview"
          role="tabpanel"
          aria-labelledby="editor-tab-preview"
          className={`bg-[#F1F3F5] px-4 sm:px-8 py-6 sm:py-8 min-h-[calc(100vh-120px)] ${
            mobileTab === 'edit' ? 'hidden print:block' : 'block'
          }`}
        >
          <div>
            <div className="flex items-center justify-between mb-3 max-w-[794px] mx-auto no-print">
              <p className="text-xs font-medium text-slate-500">Live preview</p>
              <p className="text-xs text-slate-500 font-mono tabular-nums">
                {totals.lines.length} {totals.lines.length === 1 ? 'item' : 'items'} ·{' '}
                {formatCurrency(totals.grandTotal, invoice.currency)}
              </p>
            </div>
            <InvoicePreview invoice={invoice} />
          </div>
        </div>
      </div>
    </div>
  );
}
