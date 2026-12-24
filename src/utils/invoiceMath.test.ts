import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDaysIso,
  buildInvoicesCsv,
  calculateInvoiceTotals,
  computeDashboardMetrics,
  generateNextInvoiceNumber,
  resolveInvoiceStatus,
  validateInvoice,
} from './invoiceMath';
import type { Invoice } from '../types/invoice';

function makeInvoice(overrides: Partial<Invoice> = {}): Invoice {
  return {
    id: 'inv_test',
    invoiceNumber: 'INV-1001',
    referenceNumber: 'PO-44',
    status: 'sent',
    issueDate: '2026-12-01',
    dueDate: '2026-12-31',
    paymentTermsDays: 30,
    currency: 'USD',
    template: 'executive',
    accentColor: '#0F4C3A',
    from: {
      name: 'Alder & Co.',
      email: 'billing@alder.co',
      phone: '+1 503 555 0100',
      address: '123 Main St',
      taxIdLabel: 'EIN',
      taxId: '88-1234567',
    },
    logoDataUrl: '',
    clientId: 'c1',
    billTo: {
      name: 'Meridian Labs',
      email: 'ap@meridian.io',
      phone: '',
      address: '456 Market St',
      taxId: '',
    },
    shipTo: '',
    items: [
      {
        id: 'l1',
        description: 'Design system',
        details: '',
        sku: 'DS-01',
        unit: 'hrs',
        quantity: 10,
        rate: 150,
        discountPercent: 0,
        taxable: true,
      },
      {
        id: 'l2',
        description: 'Domain registration',
        details: '',
        sku: 'DOM-01',
        unit: 'unit',
        quantity: 1,
        rate: 100,
        discountPercent: 0,
        taxable: false,
      },
    ],
    discountType: 'percent',
    discountValue: 10,
    taxLabel: 'Tax',
    taxRate: 10,
    taxMode: 'exclusive',
    shippingLabel: 'Fee',
    shippingAmount: 50,
    depositAmount: 200,
    payments: [],
    bankDetails: '',
    paymentLink: '',
    showQrCode: false,
    notes: '',
    terms: '',
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
    ...overrides,
  };
}

test('calculates exclusive tax with percent discount, non-taxable line, fee, and deposit', () => {
  const inv = makeInvoice();
  const totals = calculateInvoiceTotals(inv);
  // Gross: 1500 + 100 = 1600
  assert.equal(totals.subtotal, 1600);
  // 10% invoice discount = 160
  assert.equal(totals.invoiceDiscountAmount, 160);
  assert.equal(totals.discountedSubtotal, 1440);
  // Taxable share: 1500 * 0.9 = 1350 -> 10% exclusive tax = 135
  assert.equal(totals.taxableAmount, 1350);
  assert.equal(totals.taxTotal, 135);
  // Grand total: 1440 + 135 + 50 = 1625
  assert.equal(totals.grandTotal, 1625);
  // Balance due after 200 deposit = 1425
  assert.equal(totals.amountPaid, 200);
  assert.equal(totals.balanceDue, 1425);
});

test('calculates inclusive tax mode without adding tax on top of grand total', () => {
  const inv = makeInvoice({
    items: [
      {
        id: 'l1',
        description: 'Consulting',
        details: '',
        sku: '',
        unit: 'fixed',
        quantity: 1,
        rate: 110,
        discountPercent: 0,
        taxable: true,
      },
    ],
    discountValue: 0,
    taxRate: 10,
    taxMode: 'inclusive',
    shippingAmount: 0,
    depositAmount: 0,
  });
  const totals = calculateInvoiceTotals(inv);
  assert.equal(totals.subtotal, 110);
  assert.equal(totals.taxTotal, 10);
  assert.equal(totals.grandTotal, 110);
  assert.equal(totals.balanceDue, 110);
});

test('caps fixed discount at subtotal and handles line-level discounts', () => {
  const inv = makeInvoice({
    items: [
      {
        id: 'l1',
        description: 'Workshop',
        details: '',
        sku: '',
        unit: 'day',
        quantity: 2,
        rate: 500,
        discountPercent: 20, // 200 off -> net 800
        taxable: false,
      },
    ],
    discountType: 'fixed',
    discountValue: 9999,
    shippingAmount: 0,
    depositAmount: 0,
  });
  const totals = calculateInvoiceTotals(inv);
  assert.equal(totals.grossSubtotal, 1000);
  assert.equal(totals.lineDiscountTotal, 200);
  assert.equal(totals.subtotal, 800);
  assert.equal(totals.invoiceDiscountAmount, 800);
  assert.equal(totals.grandTotal, 0);
  assert.equal(totals.balanceDue, 0);
});

test('applies fixed discount amount before exclusive tax percentage', () => {
  const inv = makeInvoice({
    items: [
      {
        id: 'l1',
        description: 'Website build',
        details: '',
        sku: '',
        unit: 'fixed',
        quantity: 1,
        rate: 1000,
        discountPercent: 0,
        taxable: true,
      },
    ],
    discountType: 'fixed',
    discountValue: 200,
    taxRate: 10,
    taxMode: 'exclusive',
    shippingAmount: 0,
    depositAmount: 0,
  });
  const totals = calculateInvoiceTotals(inv);
  assert.equal(totals.subtotal, 1000);
  assert.equal(totals.invoiceDiscountAmount, 200);
  assert.equal(totals.discountedSubtotal, 800);
  assert.equal(totals.taxTotal, 80);
  assert.equal(totals.grandTotal, 880);
  assert.equal(totals.balanceDue, 880);
});

test('resolves overdue, partial, and paid statuses accurately', () => {
  const overdue = makeInvoice({ status: 'sent', dueDate: '2026-12-10', depositAmount: 0 });
  assert.equal(resolveInvoiceStatus(overdue, '2026-12-23'), 'overdue');

  const partial = makeInvoice({ status: 'sent', dueDate: '2026-12-31', depositAmount: 200 });
  assert.equal(resolveInvoiceStatus(partial, '2026-12-23'), 'partial');

  const paidByPayments = makeInvoice({
    status: 'sent',
    depositAmount: 200,
    payments: [{ id: 'p1', date: '2026-12-15', amount: 1425, method: 'Bank transfer', reference: 'TX-9' }],
  });
  assert.equal(resolveInvoiceStatus(paidByPayments, '2026-12-23'), 'paid');

  const draftPastDue = makeInvoice({ status: 'draft', dueDate: '2026-12-01', depositAmount: 0 });
  assert.equal(resolveInvoiceStatus(draftPastDue, '2026-12-23'), 'draft');
});

test('generates next non-colliding invoice number and adds positive/negative due days', () => {
  const res = generateNextInvoiceNumber('INV-', 1001, ['INV-1001', 'INV-1002', 'INV-1005']);
  assert.equal(res.invoiceNumber, 'INV-1006');
  assert.equal(addDaysIso('2026-12-23', 14), '2027-01-06');
  assert.equal(addDaysIso('2026-12-23', -35), '2026-11-18');
});

test('validates required invoice fields and email format', () => {
  const invalid = makeInvoice({
    invoiceNumber: '',
    dueDate: '2026-11-01',
    billTo: { name: '', email: 'not-an-email', phone: '', address: '', taxId: '' },
    items: [],
  });
  const errors = validateInvoice(invalid);
  assert.ok(errors.invoiceNumber);
  assert.ok(errors.dueDate);
  assert.ok(errors.billToName);
  assert.ok(errors.billToEmail);
  assert.ok(errors.items);

  const validErrors = validateInvoice(makeInvoice());
  assert.equal(Object.keys(validErrors).length, 0);
});

test('aggregates dashboard metrics and escapes CSV cells', () => {
  const paid = makeInvoice({ id: '1', status: 'paid', depositAmount: 0, dueDate: '2026-12-15' });
  const overdue = makeInvoice({
    id: '2',
    status: 'sent',
    depositAmount: 0,
    dueDate: '2026-12-10',
    billTo: { name: 'Smith, "Acme" Co.', email: 'a@b.com', phone: '', address: '', taxId: '' },
  });
  const metrics = computeDashboardMetrics([paid, overdue], 'USD', '2026-12-23');
  assert.equal(metrics.totalCollected, 1625);
  assert.equal(metrics.totalOverdue, 1625);
  assert.equal(metrics.counts.paid, 1);
  assert.equal(metrics.counts.overdue, 1);

  const csv = buildInvoicesCsv([overdue], '2026-12-23');
  assert.match(csv, /"Smith, ""Acme"" Co\."/);
});
