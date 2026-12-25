export interface FaqItem {
  question: string;
  answer: string;
}

export type InfoRoute = '/about' | '/privacy-policy' | '/terms-of-service' | '/contact';
export type StaticRoute = '/' | '/guides' | InfoRoute;
export type AppRoute = StaticRoute | `/guides/${string}` | '/404';

export interface PageSeoMeta {
  path: StaticRoute;
  label: string;
  title: string;
  description: string;
}

export const SITE_URL = 'https://invoiceonline.vercel.app';
export const OG_IMAGE_URL = `${SITE_URL}/og-image.png`;

export const SITE_CONFIG = {
  brandName: 'InvoiceOnline',
  domain: 'invoiceonline.vercel.app',
  url: SITE_URL,
  contactEmail: '',
  lastUpdated: 'December 23, 2026',
  // EmailJS contact form — leave empty until configured.
  // Alternatively set VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, and
  // VITE_EMAILJS_PUBLIC_KEY in Vercel Environment Variables (never add your Private Key).
  emailjs: {
    serviceId: '',
    templateId: '',
    publicKey: '',
  },
  // Google AdSense settings — leave empty until your account is approved.
  // Once approved, set ADSENSE_* env vars in Vercel or paste your IDs directly below.
  adsense: {
    clientId:
      ((import.meta as { env?: Record<string, string | undefined> }).env?.ADSENSE_CLIENT_ID ??
        '') || '',
    slots: {
      editorLeft:
        ((import.meta as { env?: Record<string, string | undefined> }).env
          ?.ADSENSE_SLOT_EDITOR_LEFT ?? '') || '',
      editorRight:
        ((import.meta as { env?: Record<string, string | undefined> }).env
          ?.ADSENSE_SLOT_EDITOR_RIGHT ?? '') || '',
      belowWorkspace:
        ((import.meta as { env?: Record<string, string | undefined> }).env
          ?.ADSENSE_SLOT_BELOW_WORKSPACE ?? '') || '',
      footerBanner:
        ((import.meta as { env?: Record<string, string | undefined> }).env
          ?.ADSENSE_SLOT_FOOTER_BANNER ?? '') || '',
    },
  },
};

export const PAGE_SEO: Record<StaticRoute, PageSeoMeta> = {
  '/': {
    path: '/',
    label: 'Home',
    title: 'InvoiceOnline – Free Online Invoice Generator & PDF Maker',
    description:
      'Create, customize, and download professional invoices free with InvoiceOnline. Auto tax and discount math, live preview, QR codes, and instant PDF export.',
  },
  '/guides': {
    path: '/guides',
    label: 'Guides',
    title: 'Invoicing Guides & Tips – InvoiceOnline',
    description:
      'Practical invoicing guides for freelancers and small businesses: invoice checklists, inclusive vs. exclusive tax, payment terms, overdue follow-ups, and multi-currency tips.',
  },
  '/about': {
    path: '/about',
    label: 'About',
    title: 'About InvoiceOnline – Free Browser-Based Invoice Generator',
    description:
      'Learn how InvoiceOnline helps freelancers and small businesses create fast, private PDF invoices saved locally in the browser with no login or signup.',
  },
  '/privacy-policy': {
    path: '/privacy-policy',
    label: 'Privacy Policy',
    title: 'Privacy Policy – InvoiceOnline',
    description:
      'Read how InvoiceOnline handles privacy: all invoice and client records stay saved locally in your browser with no account required, plus future AdSense cookie disclosures.',
  },
  '/terms-of-service': {
    path: '/terms-of-service',
    label: 'Terms of Service',
    title: 'Terms of Service – InvoiceOnline',
    description:
      'Review the terms of service for using InvoiceOnline, our free browser-based invoice generator, PDF export tools, and local storage backup responsibilities.',
  },
  '/contact': {
    path: '/contact',
    label: 'Contact',
    title: 'Contact InvoiceOnline – Support, Feedback & Inquiries',
    description:
      'Contact the InvoiceOnline team for feedback, bug reports, feature suggestions, or partnership questions about our free online invoice generator.',
  },
};

export const FOOTER_LINKS: { path: StaticRoute; label: string }[] = [
  { path: '/', label: 'Home' },
  { path: '/guides', label: 'Guides' },
  { path: '/about', label: 'About' },
  { path: '/privacy-policy', label: 'Privacy Policy' },
  { path: '/terms-of-service', label: 'Terms of Service' },
  { path: '/contact', label: 'Contact' },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Is InvoiceOnline completely free to use?',
    answer:
      'Yes. You can create, customize, preview, print, and download unlimited PDF invoices without signing up or paying a fee.',
  },
  {
    question: 'Where is my invoice and client data stored?',
    answer:
      'All business details, clients, saved items, and invoices are stored locally in your web browser using localStorage. You can also export a JSON backup anytime to move data between devices.',
  },
  {
    question: 'Can I calculate taxes and discounts automatically?',
    answer:
      'Yes. Enter any tax percentage with exclusive or inclusive calculation mode, toggle taxable status per line item, and apply either a flat currency discount amount or a percentage discount.',
  },
  {
    question: 'Does it support multiple currencies and templates?',
    answer:
      'Yes. Choose from 9 currencies including USD, EUR, GBP, INR, CAD, AUD, JPY, SGD, and AED, along with Executive, Minimal, and Classic templates and custom accent colors.',
  },
  {
    question: 'Can I download a crisp PDF or print directly?',
    answer:
      'Yes. Click PDF to download a clean vector PDF with optional payment QR codes, or click Print to open a print-ready layout with navigation and controls hidden.',
  },
  {
    question: 'How do I track partial payments and overdue invoices?',
    answer:
      'Save any invoice and manage it from the Invoices tab. You can record partial or full payments, mark invoices paid, spot overdue balances automatically, and export all records to CSV.',
  },
];
