export type NavView = 'editor' | 'invoices' | 'clients' | 'catalog' | 'settings';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'AUD' | 'INR' | 'JPY' | 'SGD' | 'AED';

export type InvoiceStatus = 'draft' | 'sent' | 'partial' | 'paid' | 'overdue';

export type TemplateId = 'executive' | 'minimal' | 'classic';

export type DiscountType = 'percent' | 'fixed';

export type TaxMode = 'exclusive' | 'inclusive';

export interface CurrencyMeta {
  code: CurrencyCode;
  label: string;
  symbol: string;
  locale: string;
  decimals: number;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  USD: { code: 'USD', label: 'US Dollar (USD)', symbol: '$', locale: 'en-US', decimals: 2 },
  EUR: { code: 'EUR', label: 'Euro (EUR)', symbol: '€', locale: 'en-IE', decimals: 2 },
  GBP: { code: 'GBP', label: 'British Pound (GBP)', symbol: '£', locale: 'en-GB', decimals: 2 },
  CAD: { code: 'CAD', label: 'Canadian Dollar (CAD)', symbol: 'CA$', locale: 'en-CA', decimals: 2 },
  AUD: { code: 'AUD', label: 'Australian Dollar (AUD)', symbol: 'A$', locale: 'en-AU', decimals: 2 },
  INR: { code: 'INR', label: 'Indian Rupee (INR)', symbol: '₹', locale: 'en-IN', decimals: 2 },
  JPY: { code: 'JPY', label: 'Japanese Yen (JPY)', symbol: '¥', locale: 'ja-JP', decimals: 0 },
  SGD: { code: 'SGD', label: 'Singapore Dollar (SGD)', symbol: 'S$', locale: 'en-SG', decimals: 2 },
  AED: { code: 'AED', label: 'UAE Dirham (AED)', symbol: 'AED', locale: 'en-AE', decimals: 2 },
};

export interface PaymentTermOption {
  id: string;
  label: string;
  days: number;
}

export const PAYMENT_TERMS: PaymentTermOption[] = [
  { id: 'due_on_receipt', label: 'Due on receipt', days: 0 },
  { id: 'net_7', label: 'Net 7', days: 7 },
  { id: 'net_14', label: 'Net 14', days: 14 },
  { id: 'net_30', label: 'Net 30', days: 30 },
  { id: 'net_45', label: 'Net 45', days: 45 },
  { id: 'net_60', label: 'Net 60', days: 60 },
];

export interface AccentSwatch {
  id: string;
  name: string;
  hex: string;
  soft: string;
}

export const ACCENT_SWATCHES: AccentSwatch[] = [
  { id: 'forest', name: 'Forest Ink', hex: '#0F4C3A', soft: '#EDF4F1' },
  { id: 'slate', name: 'Slate Graphite', hex: '#1E293B', soft: '#F1F5F9' },
  { id: 'navy', name: 'Midnight Navy', hex: '#1D3557', soft: '#EEF2F6' },
  { id: 'burgundy', name: 'Deep Oxblood', hex: '#6B2133', soft: '#F7EFF1' },
  { id: 'bronze', name: 'Warm Umber', hex: '#7C4A1E', soft: '#F7F1EB' },
  { id: 'charcoal', name: 'Carbon Black', hex: '#111827', soft: '#F3F4F6' },
];

export interface BusinessProfile {
  name: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  taxIdLabel: string;
  taxId: string;
  logoDataUrl: string;
  bankDetails: string;
  paymentLink: string;
  defaultNotes: string;
  defaultTerms: string;
}

export interface InvoiceSettings {
  invoicePrefix: string;
  nextSequence: number;
  defaultCurrency: CurrencyCode;
  defaultTaxLabel: string;
  defaultTaxRate: number;
  defaultTaxMode: TaxMode;
  defaultPaymentTermsDays: number;
  defaultTemplate: TemplateId;
  defaultAccentColor: string;
}

export interface Client {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  taxId: string;
  notes: string;
  createdAt: string;
}

export interface CatalogItem {
  id: string;
  name: string;
  description: string;
  sku: string;
  unit: string;
  rate: number;
  taxable: boolean;
}

export interface LineItem {
  id: string;
  description: string;
  details: string;
  sku: string;
  unit: string;
  quantity: number;
  rate: number;
  discountPercent: number;
  taxable: boolean;
}

export interface PaymentRecord {
  id: string;
  date: string;
  amount: number;
  method: string;
  reference: string;
}

export interface PartySnapshot {
  name: string;
  email: string;
  phone: string;
  website?: string;
  address: string;
  taxIdLabel?: string;
  taxId: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  referenceNumber: string;
  status: Exclude<InvoiceStatus, 'overdue'>;
  issueDate: string;
  dueDate: string;
  paymentTermsDays: number;
  currency: CurrencyCode;
  template: TemplateId;
  accentColor: string;
  from: PartySnapshot;
  logoDataUrl: string;
  clientId: string | null;
  billTo: PartySnapshot;
  shipTo: string;
  items: LineItem[];
  discountType: DiscountType;
  discountValue: number;
  taxLabel: string;
  taxRate: number;
  taxMode: TaxMode;
  shippingLabel: string;
  shippingAmount: number;
  depositAmount: number;
  payments: PaymentRecord[];
  bankDetails: string;
  paymentLink: string;
  showQrCode: boolean;
  notes: string;
  terms: string;
  createdAt: string;
  updatedAt: string;
}

export interface PersistedState {
  business: BusinessProfile;
  settings: InvoiceSettings;
  clients: Client[];
  catalog: CatalogItem[];
  invoices: Invoice[];
}
