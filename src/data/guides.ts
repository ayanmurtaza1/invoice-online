export type GuideCategory = 'Basics' | 'Freelancers' | 'Taxes' | 'Payments' | 'Global Billing';

export interface GuideTable {
  headers: string[];
  rows: string[][];
}

export interface GuideSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  tip?: string;
  table?: GuideTable;
}

export interface GuideArticle {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  excerpt: string;
  category: GuideCategory;
  readTime: string;
  publishedDate: string;
  updatedDate: string;
  sections: GuideSection[];
}

export const GUIDE_CATEGORIES: ('All' | GuideCategory)[] = [
  'All',
  'Basics',
  'Freelancers',
  'Taxes',
  'Payments',
  'Global Billing',
];

export const GUIDE_ARTICLES: GuideArticle[] = [
  {
    slug: 'how-to-create-a-professional-invoice',
    title: 'How to Create a Professional Invoice (Step-by-Step Guide)',
    metaTitle: 'How to Create a Professional Invoice – InvoiceOnline Guides',
    metaDescription:
      'Learn what to include on a professional invoice, how to number invoices correctly, and how to export a clean PDF that gets paid faster.',
    excerpt:
      'Everything a client expects to see on an invoice—from header details and itemized pricing to clear due dates and payment instructions.',
    category: 'Basics',
    readTime: '5 min read',
    publishedDate: '2026-12-24',
    updatedDate: '2026-12-24',
    sections: [
      {
        id: 'why-structure-matters',
        heading: 'Why invoice structure affects how fast you get paid',
        paragraphs: [
          'Accounts payable teams and busy founders review dozens of documents every week. When an invoice is cluttered or missing key details like a due date, tax ID, or bank transfer instructions, it gets pushed to the bottom of the queue for follow-up emails.',
          'A clean, predictable layout eliminates back-and-forth questions and lets the recipient approve your payment on the first look.',
        ],
      },
      {
        id: 'essential-elements',
        heading: 'The 7 essential fields every invoice needs',
        paragraphs: [
          'Whether you bill for design work, consulting hours, or physical products, include these core sections on every invoice:',
        ],
        bullets: [
          'Unique invoice number (for example, INV-0001) so both parties can reference it cleanly.',
          'Issue date and an explicit payment due date rather than vague terms like "soon".',
          'Your business name, address, email, and tax registration ID if applicable.',
          'Client billing details, including company name, billing contact, and PO number if required.',
          'Itemized line items showing description, quantity, unit rate, and calculated line total.',
          'Transparent breakdown of subtotal, discounts, tax rate, shipping/fees, and balance due.',
          'Clear payment instructions such as bank/IBAN details, online payment link, or QR code.',
        ],
      },
      {
        id: 'numbering-best-practices',
        heading: 'How to number invoices consistently',
        paragraphs: [
          'Sequential numbering keeps accounting records tidy and makes tax audits straightforward. Avoid reusing numbers or deleting sent invoices without a replacement credit note.',
          'Simple prefixes like INV-0001 or year-based sequences like 2026-001 scale cleanly from your very first client to hundreds of records.',
        ],
        tip: 'Set your preferred prefix and starting sequence once in InvoiceOnline Settings—every new invoice automatically increments from there.',
      },
      {
        id: 'sending-pdf',
        heading: 'Exporting and sending as a clean PDF',
        paragraphs: [
          'Always send finalized invoices as a locked PDF instead of an editable spreadsheet or document file. PDFs preserve exact typography, spacing, logo alignment, and payment QR codes across phones and desktop email apps.',
          'Include a concise email subject line containing both the invoice number and sender name so the client can search for it easily later.',
        ],
      },
    ],
  },
  {
    slug: 'freelance-invoicing-checklist',
    title: 'Freelance Invoicing Checklist: Never Miss a Payment Detail',
    metaTitle: 'Freelance Invoicing Checklist – InvoiceOnline Guides',
    metaDescription:
      'Use this practical pre-send freelance invoicing checklist to prevent billing mistakes, avoid payment delays, and keep clean client records.',
    excerpt:
      'A quick five-minute review before hitting send so you catch wrong dates, missing PO numbers, tax errors, and unclear descriptions.',
    category: 'Freelancers',
    readTime: '4 min read',
    publishedDate: '2026-12-24',
    updatedDate: '2026-12-24',
    sections: [
      {
        id: 'before-you-start',
        heading: 'Confirm billing details before the project wraps',
        paragraphs: [
          'Most payment delays happen because the invoice went to the wrong inbox or lacked an internal reference code. Before sending your first bill to a new client, confirm who receives invoices, whether a Purchase Order (PO) number is required, and which currency they pay in.',
        ],
      },
      {
        id: 'pre-send-checklist',
        heading: 'Quick pre-send review checklist',
        paragraphs: [
          'Take thirty seconds to scan these checks before exporting your final PDF:',
        ],
        bullets: [
          'Client company name and billing address match the signed contract or email.',
          'Invoice number is unique and follows your latest saved invoice sequence.',
          'Currency symbol matches your agreed quote (USD, EUR, GBP, INR, etc.).',
          'Each line item clearly states what was delivered, not just "Consulting work".',
          'Agreed deposits or upfront retainers are subtracted so Balance Due is exact.',
          'Tax toggle (taxable vs. non-taxable) is set accurately on each row.',
          'Payment link works when opened, and bank details contain zero typos.',
        ],
      },
      {
        id: 'keep-local-backups',
        heading: 'Organize and back up your billing history',
        paragraphs: [
          'At tax time, chasing old email attachments wastes hours. Save each finalized invoice in your Invoices list and export a periodic JSON backup or CSV summary for your bookkeeping folder.',
        ],
        tip: 'Because InvoiceOnline saves records locally in your browser with no account required, downloading a monthly JSON backup gives you a safe offline copy across devices.',
      },
    ],
  },
  {
    slug: 'inclusive-vs-exclusive-tax',
    title: 'Inclusive vs. Exclusive Tax on Invoices (VAT, GST & Sales Tax)',
    metaTitle: 'Inclusive vs Exclusive Tax Explained – InvoiceOnline Guides',
    metaDescription:
      'Understand the difference between tax-exclusive and tax-inclusive pricing on invoices with clear VAT, GST, and sales tax calculation examples.',
    excerpt:
      'Know when to add tax on top of your rate versus extracting tax from an agreed total—with side-by-side numbers.',
    category: 'Taxes',
    readTime: '4 min read',
    publishedDate: '2026-12-24',
    updatedDate: '2026-12-24',
    sections: [
      {
        id: 'core-difference',
        heading: 'What is the difference?',
        paragraphs: [
          'With exclusive tax, tax is added on top of the quoted price—common in B2B contracts and US sales tax invoicing. With inclusive tax, the tax portion is already built inside the displayed price—common in consumer pricing, retail receipts, and many VAT or GST quotes.',
          'Picking the wrong mode changes your final balance due significantly, so verify which basis your quote or contract specifies.',
        ],
      },
      {
        id: 'comparison-table',
        heading: 'Side-by-side example (10% tax on $1,000)',
        paragraphs: [
          'Here is how the exact same $1,000.00 subtotal calculates under both tax modes:',
        ],
        table: {
          headers: ['Line', 'Tax Exclusive (10% Excl.)', 'Tax Inclusive (10% Incl.)'],
          rows: [
            ['Quoted item total', '$1,000.00', '$1,000.00'],
            ['Net amount before tax', '$1,000.00', '$909.09'],
            ['Tax portion (10%)', '$100.00', '$90.91'],
            ['Final total payable', '$1,100.00', '$1,000.00'],
          ],
        },
      },
      {
        id: 'mixed-taxable-items',
        heading: 'Handling mixed taxable and non-taxable items',
        paragraphs: [
          'Sometimes a single invoice includes both taxable services and reimbursable pass-through costs that should not be taxed. Instead of creating two separate invoices, disable the Taxable checkbox on exempt line items so tax applies only to eligible rows.',
        ],
        tip: 'In InvoiceOnline, switch between Excl. and Incl. right next to the Tax rate input and toggle Taxable on individual line items to match local VAT, GST, or sales tax rules.',
      },
      {
        id: 'disclaimer',
        heading: 'Double-check local compliance',
        paragraphs: [
          'Tax registration thresholds, invoice wording, and rounding rules vary by country and state. Always confirm current filing rules with your local tax authority or accountant before issuing regulated tax invoices.',
        ],
      },
    ],
  },
  {
    slug: 'invoice-payment-terms-explained',
    title: 'Invoice Payment Terms Explained: Net 14, Net 30 & Due on Receipt',
    metaTitle: 'Invoice Payment Terms Explained – InvoiceOnline Guides',
    metaDescription:
      'Compare Due on Receipt, Net 7, Net 14, Net 30, and Net 60 invoice payment terms and choose the right window for healthy cash flow.',
    excerpt:
      'Choose payment windows that balance client expectations with steady cash flow—plus when to ask for upfront deposits.',
    category: 'Payments',
    readTime: '5 min read',
    publishedDate: '2026-12-24',
    updatedDate: '2026-12-24',
    sections: [
      {
        id: 'common-terms',
        heading: 'Common payment terms at a glance',
        paragraphs: [
          'Payment terms tell your client exactly how many calendar days they have to settle an invoice after the issue date:',
        ],
        table: {
          headers: ['Term', 'When it is due', 'Best suited for'],
          rows: [
            ['Due on receipt', 'Immediately upon receiving invoice', 'Upfront deposits, quick tasks, new clients'],
            ['Net 7', '7 calendar days after issue date', 'Small freelance projects and urgent work'],
            ['Net 14', '14 calendar days after issue date', 'Ongoing client work and healthy SMB cash flow'],
            ['Net 30', '30 calendar days after issue date', 'Established agencies and corporate clients'],
            ['Net 60', '60 calendar days after issue date', 'Large enterprise procurement contracts'],
          ],
        },
      },
      {
        id: 'how-to-choose',
        heading: 'Choosing the right term for your business',
        paragraphs: [
          'Shorter terms like Net 7 or Net 14 keep cash flowing smoothly for solo freelancers and small studios. Larger enterprise clients often require Net 30 because their finance department runs batch payments once or twice a month.',
          'Always write out the exact calendar due date alongside the term label—for example, "Net 14 (Due Jan 7, 2027)"—so nobody has to count days on a calendar.',
        ],
      },
      {
        id: 'deposits-and-milestones',
        heading: 'Use deposits on larger projects',
        paragraphs: [
          'For multi-week engagements, split billing into clear milestones such as 50% upfront on kickoff and 50% on final delivery. Recording any deposit already received directly on your final invoice keeps the remaining balance crystal clear for both sides.',
        ],
        tip: 'In InvoiceOnline, picking a Payment terms option automatically updates the Due date field whenever you change the Issue date.',
      },
    ],
  },
  {
    slug: 'how-to-handle-overdue-invoices',
    title: 'How to Handle Overdue Invoices Professionally',
    metaTitle: 'How to Handle Overdue Invoices – InvoiceOnline Guides',
    metaDescription:
      'Follow a polite, proven reminder schedule for overdue invoices—from gentle due-date nudges to firm follow-ups that protect client relationships.',
    excerpt:
      'Most late payments are honest oversights. Use a calm, structured follow-up rhythm to recover overdue balances without burning bridges.',
    category: 'Payments',
    readTime: '5 min read',
    publishedDate: '2026-12-24',
    updatedDate: '2026-12-24',
    sections: [
      {
        id: 'stay-calm',
        heading: 'Assume an oversight first, not bad intent',
        paragraphs: [
          'Emails get buried, finance contacts go on leave, and payment schedules slip by a few days. Keeping your initial reminders polite, factual, and easy to act on resolves the vast majority of late invoices quickly.',
        ],
      },
      {
        id: 'reminder-timeline',
        heading: 'A simple 4-step follow-up timeline',
        paragraphs: [
          'Follow a predictable cadence so nothing feels emotional or rushed:',
        ],
        bullets: [
          '3 days before due date: Send a friendly courtesy note attaching the PDF and payment link.',
          '1–3 days overdue: Ask if the invoice arrived safely and mention the exact balance due.',
          '7–14 days overdue: Send a firmer follow-up requesting a confirmed scheduled payment date.',
          '30+ days overdue: Call or escalate to the project sponsor and pause new deliverables until settled.',
        ],
      },
      {
        id: 'make-paying-easy',
        heading: 'Remove every friction point from your reminder',
        paragraphs: [
          'Every time you email about an overdue balance, re-attach the PDF invoice and include the payment link directly in the message body. Making the client search through old threads adds unnecessary delay.',
        ],
        tip: 'Use the Invoices tab in InvoiceOnline to spot overdue balances automatically, record partial payments as they arrive, and keep status accurate.',
      },
    ],
  },
  {
    slug: 'multi-currency-invoicing-tips',
    title: 'Invoicing International Clients: Multi-Currency Tips',
    metaTitle: 'Multi-Currency Invoicing Tips – InvoiceOnline Guides',
    metaDescription:
      'Learn how to bill overseas clients clearly with the right currency, SWIFT/IBAN transfer details, tax notes, and clean PDF formatting.',
    excerpt:
      'Avoid surprise bank fees, rejected wire transfers, and conversion confusion when invoicing clients across borders.',
    category: 'Global Billing',
    readTime: '4 min read',
    publishedDate: '2026-12-24',
    updatedDate: '2026-12-24',
    sections: [
      {
        id: 'agree-on-currency',
        heading: 'Agree on currency and who covers transfer fees',
        paragraphs: [
          'Before starting work with an overseas client, confirm whether you will invoice in their local currency (such as EUR or GBP) or yours (such as USD or INR). Also note clearly in your invoice terms who covers intermediary wire transfer or foreign exchange fees so you do not receive less than the billed total.',
        ],
      },
      {
        id: 'transfer-details',
        heading: 'Include complete international transfer details',
        paragraphs: [
          'Domestic account numbers rarely work across borders. Double-check these fields inside your Bank / transfer details box:',
        ],
        bullets: [
          'Full legal account holder name matching your bank account.',
          'IBAN (for Europe/UK) or account number plus routing/IFSC code.',
          'SWIFT / BIC code and bank branch name/address.',
          'Online payment link or QR code if the client prefers card or wallet payments.',
        ],
      },
      {
        id: 'date-and-currency-clarity',
        heading: 'Use unambiguous dates and currency codes',
        paragraphs: [
          'Numeric dates like 04/07/2027 mean April 7 in the United States and July 4 in much of Europe and India. Always write out the month name (for example, Jul 4, 2027) and include the three-letter ISO currency code (USD, EUR, GBP, INR, CAD, AUD, JPY, SGD, AED) beside the final total.',
        ],
        tip: 'InvoiceOnline automatically formats dates with month names and supports 9 global currencies with proper symbols and ISO codes on every PDF.',
      },
    ],
  },
];

export function findGuideBySlug(slug: string): GuideArticle | undefined {
  return GUIDE_ARTICLES.find((g) => g.slug === slug);
}
