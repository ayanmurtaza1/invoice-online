import type { BusinessProfile, InvoiceSettings, PersistedState } from '../types/invoice';

export const DEFAULT_BUSINESS: BusinessProfile = {
  name: '',
  email: '',
  phone: '',
  website: '',
  address: '',
  taxIdLabel: 'Tax ID',
  taxId: '',
  logoDataUrl: '',
  bankDetails: '',
  paymentLink: '',
  defaultNotes: 'Thank you for your business.',
  defaultTerms: 'Payment is due by the date shown above.',
};

export const DEFAULT_SETTINGS: InvoiceSettings = {
  invoicePrefix: 'INV-',
  nextSequence: 1,
  defaultCurrency: 'USD',
  defaultTaxLabel: 'Tax',
  defaultTaxRate: 0,
  defaultTaxMode: 'exclusive',
  defaultPaymentTermsDays: 14,
  defaultTemplate: 'executive',
  defaultAccentColor: '#0F4C3A',
};

export function createInitialState(): PersistedState {
  return {
    business: { ...DEFAULT_BUSINESS },
    settings: { ...DEFAULT_SETTINGS },
    clients: [],
    catalog: [],
    invoices: [],
  };
}
