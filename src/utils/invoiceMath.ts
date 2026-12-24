import {
  CURRENCIES,
  type BusinessProfile,
  type CurrencyCode,
  type Invoice,
  type InvoiceSettings,
  type InvoiceStatus,
  type LineItem,
} from '../types/invoice';

export interface CalculatedLineItem {
  id: string;
  gross: number;
  discountAmount: number;
  net: number;
  taxAmount: number;
  total: number;
}

export interface InvoiceTotals {
  lines: CalculatedLineItem[];
  grossSubtotal: number;
  lineDiscountTotal: number;
  subtotal: number;
  invoiceDiscountAmount: number;
  discountedSubtotal: number;
  taxableAmount: number;
  taxTotal: number;
  shippingAmount: number;
  grandTotal: number;
  depositAmount: number;
  paymentsTotal: number;
  amountPaid: number;
  balanceDue: number;
}

export interface InvoiceValidationErrors {
  invoiceNumber?: string;
  issueDate?: string;
  dueDate?: string;
  fromName?: string;
  billToName?: string;
  billToEmail?: string;
  items?: string;
}

export interface DashboardMetrics {
  totalCollected: number;
  totalOutstanding: number;
  totalOverdue: number;
  totalDraft: number;
  counts: Record<InvoiceStatus, number>;
  mixedCurrencies: boolean;
}

export function roundMoney(value: number, decimals = 2): number {
  if (!Number.isFinite(value)) return 0;
  const factor = Math.pow(10, decimals);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

function clampNonNegative(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function clampPercent(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  if (value > 100) return 100;
  return value;
}

export function calculateLineItem(item: LineItem, decimals = 2): {
  id: string;
  gross: number;
  discountAmount: number;
  net: number;
} {
  const qty = clampNonNegative(item.quantity);
  const rate = clampNonNegative(item.rate);
  const discPct = clampPercent(item.discountPercent);
  const gross = roundMoney(qty * rate, decimals);
  const discountAmount = roundMoney(gross * (discPct / 100), decimals);
  const net = roundMoney(Math.max(0, gross - discountAmount), decimals);
  return { id: item.id, gross, discountAmount, net };
}

export function calculateInvoiceTotals(invoice: Invoice): InvoiceTotals {
  const decimals = CURRENCIES[invoice.currency]?.decimals ?? 2;
  const taxRate = clampPercent(invoice.taxRate);
  const shippingAmount = roundMoney(clampNonNegative(invoice.shippingAmount), decimals);

  const rawLines = invoice.items.map((item) => ({
    item,
    ...calculateLineItem(item, decimals),
  }));

  const grossSubtotal = roundMoney(
    rawLines.reduce((sum, l) => sum + l.gross, 0),
    decimals
  );
  const lineDiscountTotal = roundMoney(
    rawLines.reduce((sum, l) => sum + l.discountAmount, 0),
    decimals
  );
  const subtotal = roundMoney(
    rawLines.reduce((sum, l) => sum + l.net, 0),
    decimals
  );

  let invoiceDiscountAmount = 0;
  if (invoice.discountType === 'percent') {
    invoiceDiscountAmount = roundMoney(subtotal * (clampPercent(invoice.discountValue) / 100), decimals);
  } else {
    invoiceDiscountAmount = roundMoney(
      Math.min(subtotal, clampNonNegative(invoice.discountValue)),
      decimals
    );
  }

  const discountedSubtotal = roundMoney(Math.max(0, subtotal - invoiceDiscountAmount), decimals);
  const discountRatio = subtotal > 0 ? discountedSubtotal / subtotal : 0;

  let taxableAmount = 0;
  let taxTotal = 0;

  const lines: CalculatedLineItem[] = rawLines.map((l) => {
    const allocatedNet = roundMoney(l.net * discountRatio, decimals);
    if (!l.item.taxable || taxRate === 0) {
      return {
        id: l.id,
        gross: l.gross,
        discountAmount: l.discountAmount,
        net: l.net,
        taxAmount: 0,
        total: l.net,
      };
    }

    taxableAmount = roundMoney(taxableAmount + allocatedNet, decimals);
    let lineTax = 0;
    if (invoice.taxMode === 'inclusive') {
      lineTax = roundMoney(allocatedNet - allocatedNet / (1 + taxRate / 100), decimals);
    } else {
      lineTax = roundMoney(allocatedNet * (taxRate / 100), decimals);
    }
    taxTotal = roundMoney(taxTotal + lineTax, decimals);
    return {
      id: l.id,
      gross: l.gross,
      discountAmount: l.discountAmount,
      net: l.net,
      taxAmount: lineTax,
      total: invoice.taxMode === 'inclusive' ? l.net : roundMoney(l.net + lineTax, decimals),
    };
  });

  // Compute aggregate tax from total taxableAmount to prevent penny drift across multiple rows
  if (taxRate > 0 && taxableAmount > 0) {
    if (invoice.taxMode === 'inclusive') {
      taxTotal = roundMoney(taxableAmount - taxableAmount / (1 + taxRate / 100), decimals);
    } else {
      taxTotal = roundMoney(taxableAmount * (taxRate / 100), decimals);
    }
  } else {
    taxTotal = 0;
  }

  const grandTotal =
    invoice.taxMode === 'inclusive'
      ? roundMoney(discountedSubtotal + shippingAmount, decimals)
      : roundMoney(discountedSubtotal + taxTotal + shippingAmount, decimals);

  const depositAmount = roundMoney(clampNonNegative(invoice.depositAmount), decimals);
  const paymentsTotal = roundMoney(
    invoice.payments.reduce((sum, p) => sum + clampNonNegative(p.amount), 0),
    decimals
  );
  const amountPaid = roundMoney(depositAmount + paymentsTotal, decimals);
  const balanceDue = roundMoney(Math.max(0, grandTotal - amountPaid), decimals);

  return {
    lines,
    grossSubtotal,
    lineDiscountTotal,
    subtotal,
    invoiceDiscountAmount,
    discountedSubtotal,
    taxableAmount,
    taxTotal,
    shippingAmount,
    grandTotal,
    depositAmount,
    paymentsTotal,
    amountPaid,
    balanceDue,
  };
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(isoDate: string, days: number): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return getTodayIso();
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  date.setUTCDate(date.getUTCDate() + Math.trunc(days));
  const ny = date.getUTCFullYear();
  const nm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const nd = String(date.getUTCDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
}

export function resolveInvoiceStatus(invoice: Invoice, todayIso = getTodayIso()): InvoiceStatus {
  const totals = calculateInvoiceTotals(invoice);
  if (invoice.status === 'paid' || (totals.grandTotal > 0 && totals.balanceDue === 0 && totals.amountPaid > 0)) {
    return 'paid';
  }
  if (totals.amountPaid > 0 && totals.balanceDue > 0 && invoice.status !== 'draft') {
    if (invoice.dueDate && invoice.dueDate < todayIso) {
      return 'overdue';
    }
    return 'partial';
  }
  if (invoice.status === 'sent' && invoice.dueDate && invoice.dueDate < todayIso && totals.balanceDue > 0) {
    return 'overdue';
  }
  if (invoice.status === 'partial' && invoice.dueDate && invoice.dueDate < todayIso && totals.balanceDue > 0) {
    return 'overdue';
  }
  return invoice.status;
}

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  const meta = CURRENCIES[currency] ?? CURRENCIES.USD;
  try {
    return new Intl.NumberFormat(meta.locale, {
      style: 'currency',
      currency: meta.code,
      minimumFractionDigits: meta.decimals,
      maximumFractionDigits: meta.decimals,
    }).format(Number.isFinite(amount) ? amount : 0);
  } catch {
    return `${meta.symbol}${roundMoney(amount, meta.decimals).toFixed(meta.decimals)}`;
  }
}

export function formatDateShort(isoDate: string): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return '—';
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function generateNextInvoiceNumber(
  prefix: string,
  nextSequence: number,
  existingNumbers: string[]
): { invoiceNumber: string; nextSequence: number } {
  const cleanPrefix = prefix.trim() || 'INV-';
  const taken = new Set(existingNumbers.map((n) => n.trim().toLowerCase()));
  let seq = Math.max(1, Math.floor(nextSequence || 1));

  // Ensure sequence stays ahead of any matching existing invoice numbers
  const escaped = cleanPrefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`^${escaped}(\\d+)$`, 'i');
  for (const num of existingNumbers) {
    const match = num.trim().match(re);
    if (match) {
      const parsed = parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed >= seq) {
        seq = parsed + 1;
      }
    }
  }

  let candidate = `${cleanPrefix}${String(seq).padStart(4, '0')}`;
  while (taken.has(candidate.toLowerCase())) {
    seq += 1;
    candidate = `${cleanPrefix}${String(seq).padStart(4, '0')}`;
  }
  return { invoiceNumber: candidate, nextSequence: seq + 1 };
}

export function validateInvoice(invoice: Invoice): InvoiceValidationErrors {
  const errors: InvoiceValidationErrors = {};
  if (!invoice.invoiceNumber.trim()) {
    errors.invoiceNumber = 'Invoice number is required.';
  }
  if (!invoice.issueDate) {
    errors.issueDate = 'Issue date is required.';
  }
  if (!invoice.dueDate) {
    errors.dueDate = 'Due date is required.';
  } else if (invoice.issueDate && invoice.dueDate < invoice.issueDate) {
    errors.dueDate = 'Due date cannot be before issue date.';
  }
  if (!invoice.from.name.trim()) {
    errors.fromName = 'Your business name is required.';
  }
  if (!invoice.billTo.name.trim()) {
    errors.billToName = 'Client name is required.';
  }
  if (invoice.billTo.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(invoice.billTo.email.trim())) {
    errors.billToEmail = 'Enter a valid email address.';
  }
  const hasValidItem = invoice.items.some((item) => item.description.trim().length > 0 && item.quantity > 0);
  if (invoice.items.length === 0 || !hasValidItem) {
    errors.items = 'Add at least one line item with a description and quantity above 0.';
  }
  return errors;
}

export function computeDashboardMetrics(
  invoices: Invoice[],
  baseCurrency: CurrencyCode,
  todayIso = getTodayIso()
): DashboardMetrics {
  const counts: Record<InvoiceStatus, number> = {
    draft: 0,
    sent: 0,
    partial: 0,
    paid: 0,
    overdue: 0,
  };

  let totalCollected = 0;
  let totalOutstanding = 0;
  let totalOverdue = 0;
  let totalDraft = 0;
  let mixedCurrencies = false;

  for (const inv of invoices) {
    const status = resolveInvoiceStatus(inv, todayIso);
    counts[status] += 1;
    if (inv.currency !== baseCurrency) {
      mixedCurrencies = true;
    }
    const totals = calculateInvoiceTotals(inv);
    if (status === 'draft') {
      totalDraft += totals.grandTotal;
    } else if (status === 'paid') {
      totalCollected += totals.grandTotal;
    } else if (status === 'overdue') {
      totalCollected += totals.amountPaid;
      totalOverdue += totals.balanceDue;
      totalOutstanding += totals.balanceDue;
    } else {
      totalCollected += totals.amountPaid;
      totalOutstanding += totals.balanceDue;
    }
  }

  return {
    totalCollected: roundMoney(totalCollected),
    totalOutstanding: roundMoney(totalOutstanding),
    totalOverdue: roundMoney(totalOverdue),
    totalDraft: roundMoney(totalDraft),
    counts,
    mixedCurrencies,
  };
}

function csvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildInvoicesCsv(invoices: Invoice[], todayIso = getTodayIso()): string {
  const header = [
    'Invoice Number',
    'Status',
    'Client',
    'Client Email',
    'Issue Date',
    'Due Date',
    'Currency',
    'Subtotal',
    'Discount',
    'Tax',
    'Shipping',
    'Total',
    'Amount Paid',
    'Balance Due',
    'Reference',
  ];
  const rows = invoices.map((inv) => {
    const t = calculateInvoiceTotals(inv);
    const status = resolveInvoiceStatus(inv, todayIso);
    return [
      inv.invoiceNumber,
      status,
      inv.billTo.name,
      inv.billTo.email,
      inv.issueDate,
      inv.dueDate,
      inv.currency,
      t.subtotal.toFixed(2),
      t.invoiceDiscountAmount.toFixed(2),
      t.taxTotal.toFixed(2),
      t.shippingAmount.toFixed(2),
      t.grandTotal.toFixed(2),
      t.amountPaid.toFixed(2),
      t.balanceDue.toFixed(2),
      inv.referenceNumber,
    ].map(csvCell);
  });
  return [header.map(csvCell).join(','), ...rows.map((r) => r.join(','))].join('\n');
}

export function createId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function createEmptyLineItem(defaultTaxable = true): LineItem {
  return {
    id: createId('li'),
    description: '',
    details: '',
    sku: '',
    unit: 'hrs',
    quantity: 1,
    rate: 0,
    discountPercent: 0,
    taxable: defaultTaxable,
  };
}

export function createEmptyInvoice(
  business: BusinessProfile,
  settings: InvoiceSettings,
  existingNumbers: string[],
  todayIso = getTodayIso()
): Invoice {
  const { invoiceNumber } = generateNextInvoiceNumber(
    settings.invoicePrefix,
    settings.nextSequence,
    existingNumbers
  );
  const nowIso = new Date().toISOString();
  return {
    id: createId('inv'),
    invoiceNumber,
    referenceNumber: '',
    status: 'draft',
    issueDate: todayIso,
    dueDate: addDaysIso(todayIso, settings.defaultPaymentTermsDays),
    paymentTermsDays: settings.defaultPaymentTermsDays,
    currency: settings.defaultCurrency,
    template: settings.defaultTemplate,
    accentColor: settings.defaultAccentColor,
    from: {
      name: business.name,
      email: business.email,
      phone: business.phone,
      website: business.website,
      address: business.address,
      taxIdLabel: business.taxIdLabel,
      taxId: business.taxId,
    },
    logoDataUrl: business.logoDataUrl,
    clientId: null,
    billTo: {
      name: '',
      email: '',
      phone: '',
      address: '',
      taxId: '',
    },
    shipTo: '',
    items: [createEmptyLineItem(true)],
    discountType: 'percent',
    discountValue: 0,
    taxLabel: settings.defaultTaxLabel,
    taxRate: settings.defaultTaxRate,
    taxMode: settings.defaultTaxMode,
    shippingLabel: 'Additional fee',
    shippingAmount: 0,
    depositAmount: 0,
    payments: [],
    bankDetails: business.bankDetails,
    paymentLink: business.paymentLink,
    showQrCode: Boolean(business.paymentLink),
    notes: business.defaultNotes,
    terms: business.defaultTerms,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}
