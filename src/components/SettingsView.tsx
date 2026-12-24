import { useRef, useState } from 'react';
import { Download, Pipette, RotateCcw, Upload } from 'lucide-react';
import {
  ACCENT_SWATCHES,
  CURRENCIES,
  PAYMENT_TERMS,
  type BusinessProfile,
  type CurrencyCode,
  type InvoiceSettings,
  type PersistedState,
  type TaxMode,
  type TemplateId,
} from '../types/invoice';
import { Modal } from './Modal';

interface SettingsViewProps {
  business: BusinessProfile;
  settings: InvoiceSettings;
  onSaveBusiness: (business: BusinessProfile) => void;
  onSaveSettings: (settings: InvoiceSettings) => void;
  onExportBackup: () => void;
  onImportBackup: (state: PersistedState) => void;
  onClearAllData: () => void;
}

const inputClass =
  'w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg placeholder:text-slate-400 focus:border-[#0F4C3A] focus:ring-2 focus:ring-[#0F4C3A]/15 focus:outline-none';
const labelClass = 'block text-xs font-medium text-slate-600 mb-1.5';

export function SettingsView({
  business,
  settings,
  onSaveBusiness,
  onSaveSettings,
  onExportBackup,
  onImportBackup,
  onClearAllData,
}: SettingsViewProps) {
  const [logoError, setLogoError] = useState('');
  const [importError, setImportError] = useState('');
  const [resetOpen, setResetOpen] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const patchBusiness = (partial: Partial<BusinessProfile>) => {
    onSaveBusiness({ ...business, ...partial });
  };

  const patchSettings = (partial: Partial<InvoiceSettings>) => {
    onSaveSettings({ ...settings, ...partial });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLogoError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setLogoError('Choose a PNG, JPG, or WebP image file.');
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      setLogoError('Logo image must be under 1.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        patchBusiness({ logoDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError('');
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PersistedState;
        if (
          !parsed ||
          typeof parsed !== 'object' ||
          !parsed.business ||
          !parsed.settings ||
          !Array.isArray(parsed.invoices)
        ) {
          setImportError('Invalid backup file format.');
          return;
        }
        onImportBackup(parsed);
      } catch {
        setImportError('Could not read JSON backup file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="max-w-[840px] mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-10">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-display">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Changes save automatically and pre-fill every new invoice.
        </p>
      </header>

      {/* Business Profile */}
      <section className="space-y-5 pb-8 border-b border-slate-200">
        <div>
          <h2 className="text-base font-semibold text-slate-900 font-display">Business profile</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Shown in the sender header of your invoices and PDFs.
          </p>
        </div>

        {/* Logo uploader */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="w-16 h-16 rounded-lg border border-slate-200 bg-white flex items-center justify-center overflow-hidden shrink-0">
            {business.logoDataUrl ? (
              <img
                src={business.logoDataUrl}
                alt="Business logo preview"
                className="w-full h-full object-contain p-1"
              />
            ) : (
              <span className="text-xs text-slate-400">No logo</span>
            )}
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <input
                ref={logoInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleLogoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                Upload logo
              </button>
              {business.logoDataUrl && (
                <button
                  type="button"
                  onClick={() => patchBusiness({ logoDataUrl: '' })}
                  className="px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg"
                >
                  Remove
                </button>
              )}
            </div>
            <p className="text-xs text-slate-500">PNG, JPG, or WebP up to 1.5 MB.</p>
            {logoError && <p className="text-xs text-red-600">{logoError}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="set-biz-name" className={labelClass}>
              Business name
            </label>
            <input
              id="set-biz-name"
              type="text"
              value={business.name}
              onChange={(e) => patchBusiness({ name: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="set-biz-email" className={labelClass}>
              Billing email
            </label>
            <input
              id="set-biz-email"
              type="email"
              value={business.email}
              onChange={(e) => patchBusiness({ email: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="set-biz-phone" className={labelClass}>
              Phone
            </label>
            <input
              id="set-biz-phone"
              type="text"
              value={business.phone}
              onChange={(e) => patchBusiness({ phone: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="set-biz-web" className={labelClass}>
              Website
            </label>
            <input
              id="set-biz-web"
              type="text"
              value={business.website}
              onChange={(e) => patchBusiness({ website: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="set-tax-label-biz" className={labelClass}>
              Tax ID label
            </label>
            <input
              id="set-tax-label-biz"
              type="text"
              value={business.taxIdLabel}
              onChange={(e) => patchBusiness({ taxIdLabel: e.target.value })}
              placeholder="EIN, VAT, GST, ABN..."
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="set-tax-id-biz" className={labelClass}>
              Tax ID number
            </label>
            <input
              id="set-tax-id-biz"
              type="text"
              value={business.taxId}
              onChange={(e) => patchBusiness({ taxId: e.target.value })}
              className={`${inputClass} font-mono`}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="set-biz-address" className={labelClass}>
              Business address
            </label>
            <textarea
              id="set-biz-address"
              rows={3}
              value={business.address}
              onChange={(e) => patchBusiness({ address: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {/* Invoice Defaults */}
      <section className="space-y-5 pb-8 border-b border-slate-200">
        <div>
          <h2 className="text-base font-semibold text-slate-900 font-display">Invoice defaults</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Applied when you click New Invoice.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="set-prefix" className={labelClass}>
              Number prefix
            </label>
            <input
              id="set-prefix"
              type="text"
              value={settings.invoicePrefix}
              onChange={(e) => patchSettings({ invoicePrefix: e.target.value })}
              className={`${inputClass} font-mono`}
            />
          </div>
          <div>
            <label htmlFor="set-next-seq" className={labelClass}>
              Next sequence
            </label>
            <input
              id="set-next-seq"
              type="number"
              min="1"
              step="1"
              value={settings.nextSequence}
              onChange={(e) =>
                patchSettings({ nextSequence: Math.max(1, parseInt(e.target.value, 10) || 1) })
              }
              className={`${inputClass} font-mono text-right tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="set-currency" className={labelClass}>
              Default currency
            </label>
            <select
              id="set-currency"
              value={settings.defaultCurrency}
              onChange={(e) =>
                patchSettings({ defaultCurrency: e.target.value as CurrencyCode })
              }
              className={inputClass}
            >
              {Object.values(CURRENCIES).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="set-tax-label" className={labelClass}>
              Default tax label
            </label>
            <input
              id="set-tax-label"
              type="text"
              value={settings.defaultTaxLabel}
              onChange={(e) => patchSettings({ defaultTaxLabel: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="set-tax-rate" className={labelClass}>
              Default tax rate (%)
            </label>
            <input
              id="set-tax-rate"
              type="number"
              min="0"
              max="100"
              step="any"
              value={settings.defaultTaxRate}
              onChange={(e) =>
                patchSettings({ defaultTaxRate: parseFloat(e.target.value) || 0 })
              }
              className={`${inputClass} font-mono text-right tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="set-tax-mode" className={labelClass}>
              Default tax mode
            </label>
            <select
              id="set-tax-mode"
              value={settings.defaultTaxMode}
              onChange={(e) => patchSettings({ defaultTaxMode: e.target.value as TaxMode })}
              className={inputClass}
            >
              <option value="exclusive">Exclusive (added on top)</option>
              <option value="inclusive">Inclusive (included in price)</option>
            </select>
          </div>

          <div>
            <label htmlFor="set-terms" className={labelClass}>
              Payment terms
            </label>
            <select
              id="set-terms"
              value={String(settings.defaultPaymentTermsDays)}
              onChange={(e) =>
                patchSettings({ defaultPaymentTermsDays: parseInt(e.target.value, 10) || 0 })
              }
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
            <label htmlFor="set-template" className={labelClass}>
              Default template
            </label>
            <select
              id="set-template"
              value={settings.defaultTemplate}
              onChange={(e) =>
                patchSettings({ defaultTemplate: e.target.value as TemplateId })
              }
              className={inputClass}
            >
              <option value="executive">Executive</option>
              <option value="minimal">Minimal</option>
              <option value="classic">Classic</option>
            </select>
          </div>

          <div>
            <p className={labelClass}>Default accent</p>
            <div className="flex items-center gap-2 pt-1.5">
              {ACCENT_SWATCHES.map((swatch) => {
                const active =
                  settings.defaultAccentColor.toLowerCase() === swatch.hex.toLowerCase();
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    onClick={() => patchSettings({ defaultAccentColor: swatch.hex })}
                    aria-label={`Default accent ${swatch.name}`}
                    className={`w-6 h-6 rounded-full ${
                      active ? 'ring-2 ring-offset-2 ring-slate-900' : 'hover:scale-110'
                    } transition-transform`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                );
              })}
              {(() => {
                const isCustom = !ACCENT_SWATCHES.some(
                  (s) => s.hex.toLowerCase() === settings.defaultAccentColor.toLowerCase()
                );
                return (
                  <label
                    title={`Custom default color (${settings.defaultAccentColor.toUpperCase()})`}
                    className={`relative w-6 h-6 rounded-full cursor-pointer inline-flex items-center justify-center transition-transform ${
                      isCustom
                        ? 'ring-2 ring-offset-2 ring-slate-900'
                        : 'bg-white border border-dashed border-slate-400 text-slate-600 hover:border-slate-700 hover:text-slate-900 hover:scale-110'
                    }`}
                    style={isCustom ? { backgroundColor: settings.defaultAccentColor } : undefined}
                  >
                    <input
                      type="color"
                      value={settings.defaultAccentColor}
                      onChange={(e) => patchSettings({ defaultAccentColor: e.target.value })}
                      aria-label="Choose custom default accent color"
                      className="sr-only"
                    />
                    {!isCustom && <Pipette className="w-3 h-3" aria-hidden="true" />}
                  </label>
                );
              })()}
            </div>
          </div>
        </div>
      </section>

      {/* Default Payment & Notes */}
      <section className="space-y-4 pb-8 border-b border-slate-200">
        <h2 className="text-base font-semibold text-slate-900 font-display">
          Payment instructions &amp; footer text
        </h2>
        <div>
          <label htmlFor="set-bank" className={labelClass}>
            Default bank / transfer details
          </label>
          <textarea
            id="set-bank"
            rows={4}
            value={business.bankDetails}
            onChange={(e) => patchBusiness({ bankDetails: e.target.value })}
            className={`${inputClass} font-mono text-xs`}
          />
        </div>
        <div>
          <label htmlFor="set-paylink" className={labelClass}>
            Default payment link (for QR codes)
          </label>
          <input
            id="set-paylink"
            type="url"
            value={business.paymentLink}
            onChange={(e) => patchBusiness({ paymentLink: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="set-notes" className={labelClass}>
            Default notes
          </label>
          <textarea
            id="set-notes"
            rows={2}
            value={business.defaultNotes}
            onChange={(e) => patchBusiness({ defaultNotes: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="set-terms-default" className={labelClass}>
            Default terms &amp; conditions
          </label>
          <textarea
            id="set-terms-default"
            rows={2}
            value={business.defaultTerms}
            onChange={(e) => patchBusiness({ defaultTerms: e.target.value })}
            className={inputClass}
          />
        </div>
      </section>

      {/* Data Backup & Reset */}
      <section className="space-y-4 pb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 font-display">Backup &amp; data</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            All records stay in this browser. Export a JSON backup to move between devices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExportBackup}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Export JSON backup
          </button>

          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            Restore backup
          </button>

          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-red-700 bg-white border border-red-200 rounded-lg hover:bg-red-50"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Clear all data
          </button>
        </div>
        {importError && <p className="text-xs text-red-600">{importError}</p>}
      </section>

      <Modal
        open={resetOpen}
        title="Clear all saved data"
        description="This permanently removes your business profile, clients, catalog items, and invoices saved in this browser."
        onClose={() => setResetOpen(false)}
        maxWidthClass="max-w-md"
      >
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setResetOpen(false)}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onClearAllData();
              setResetOpen(false);
            }}
            className="px-4 py-2 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
          >
            Clear Data
          </button>
        </div>
      </Modal>
    </div>
  );
}
