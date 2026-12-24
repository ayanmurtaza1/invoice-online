import { useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  Building2,
  Calculator,
  FileDown,
  FolderArchive,
  FolderKanban,
  Globe,
  LayoutTemplate,
  Minus,
  Percent,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { FAQ_ITEMS, FOOTER_LINKS, SITE_CONFIG, type AppRoute } from '../config/site';
import { AdSlot } from './AdSlot';

interface SeoContentSectionProps {
  onNavigate: (path: AppRoute) => void;
}

const STEPS = [
  {
    num: '01',
    Icon: Building2,
    title: 'Enter sender and client details',
    text: 'Add your business name, logo, tax ID, and address once in Settings. Pick saved clients from your directory for one-click billing.',
  },
  {
    num: '02',
    Icon: Calculator,
    title: 'Add items, taxes, and discounts',
    text: 'Insert services or products with quantities and rates, toggle taxable rows, apply a percentage or flat discount, and watch totals update live.',
  },
  {
    num: '03',
    Icon: FileDown,
    title: 'Export PDF or track payments',
    text: 'Download a sharp vector PDF with optional payment QR codes, print directly, or save to your Invoices list to track partial and overdue balances.',
  },
];

const HIGHLIGHTS = [
  {
    Icon: ShieldCheck,
    title: 'Private browser storage',
    text: 'No login or signup needed. Every invoice and client record stays saved locally on your device.',
  },
  {
    Icon: Calculator,
    title: 'Automatic invoice math',
    text: 'Accurate subtotals, line-item and flat discounts, deposits, and live balance due totals.',
  },
  {
    Icon: Percent,
    title: 'Flexible tax modes',
    text: 'Supports exclusive and inclusive VAT, GST, or sales tax with per-row taxable toggles.',
  },
  {
    Icon: LayoutTemplate,
    title: 'Three clean templates',
    text: 'Switch between Executive, Minimal, and Classic layouts with custom accent colors and logo.',
  },
  {
    Icon: Globe,
    title: 'Nine global currencies',
    text: 'Invoice clients worldwide in USD, EUR, GBP, INR, CAD, AUD, JPY, SGD, or AED formatting.',
  },
  {
    Icon: FolderArchive,
    title: 'Directory & easy backups',
    text: 'Reusable clients and catalog items, payment tracking, CSV exports, and full JSON backups.',
  },
];

const PRODUCT_PATHS = new Set<AppRoute>(['/', '/guides', '/about', '/contact']);
const LEGAL_PATHS = new Set<AppRoute>(['/privacy-policy', '/terms-of-service']);

export function SeoContentSection({ onNavigate }: SeoContentSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, path: AppRoute) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const productLinks = FOOTER_LINKS.filter((link) => PRODUCT_PATHS.has(link.path));
  const legalLinks = FOOTER_LINKS.filter((link) => LEGAL_PATHS.has(link.path));

  return (
    <div className="no-print @container border-t border-slate-200 bg-white">
      {/* Reserved AdSense Slot (hidden cleanly until approved & configured) */}
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8">
        <AdSlot slotId={SITE_CONFIG.adsense.slots.belowWorkspace} format="auto" />
      </div>

      {/* Section 1: How it works */}
      <section aria-labelledby="how-it-works-heading" className="bg-white">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="flex flex-col @2xl:flex-row @2xl:items-end justify-between gap-4 mb-10 sm:mb-12">
            <div className="max-w-2xl space-y-2.5">
              <p className="font-mono text-xs font-medium tracking-wider uppercase text-[#0F4C3A]">
                How it works
              </p>
              <h2
                id="how-it-works-heading"
                className="text-2xl sm:text-[30px] font-bold tracking-tight text-slate-900 font-display leading-tight"
              >
                How to create a professional invoice online
              </h2>
              <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                Generate clean, accurate invoices in seconds with no login or signup required. Everything saves locally in your browser and exports cleanly to PDF or print.
              </p>
            </div>
            <button
              type="button"
              onClick={handleBackToTop}
              className="self-start @2xl:self-end inline-flex items-center gap-1.5 text-sm font-medium text-[#0F4C3A] hover:text-[#0B3A2C] hover:underline whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              Back to editor
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 @4xl:grid-cols-3 gap-4 sm:gap-5 @4xl:gap-6">
            {STEPS.map(({ num, Icon, title, text }) => (
              <article
                key={num}
                className="h-full rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 flex flex-col @xl:flex-row @4xl:flex-col @xl:items-start gap-4 @xl:gap-5 @4xl:gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-[#0F4C3A]/30 transition-colors"
              >
                <div className="flex items-center justify-between @xl:flex-col @xl:items-center @4xl:flex-row @4xl:items-center @4xl:w-full gap-3 shrink-0">
                  <span className="w-10 h-10 rounded-xl bg-[#EDF4F1] text-[#0F4C3A] border border-[#D8E7E1] flex items-center justify-center shrink-0">
                    <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-medium text-slate-400 tabular-nums whitespace-nowrap">
                    STEP {num}
                  </span>
                </div>
                <div className="space-y-1.5 @4xl:space-y-2 flex-1 min-w-0">
                  <h3 className="text-[15px] sm:text-base font-semibold text-slate-900 font-display leading-snug">
                    {title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: Key Features */}
      <section
        aria-labelledby="features-heading"
        className="bg-[#F8FAFC] border-y border-slate-200/80"
      >
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="max-w-2xl space-y-2.5 mb-10 sm:mb-12">
            <p className="font-mono text-xs font-medium tracking-wider uppercase text-[#0F4C3A]">
              Features
            </p>
            <h2
              id="features-heading"
              className="text-2xl sm:text-[30px] font-bold tracking-tight text-slate-900 font-display leading-tight"
            >
              Everything needed for everyday billing
            </h2>
            <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
              Built for freelancers, studios, and small businesses who want dependable invoicing without heavy accounting software.
            </p>
          </div>

          <ul className="grid grid-cols-1 @xl:grid-cols-2 @4xl:grid-cols-3 gap-4 sm:gap-5">
            {HIGHLIGHTS.map(({ Icon, title, text }) => (
              <li
                key={title}
                className="h-full rounded-xl border border-slate-200/90 bg-white p-5 sm:p-6 flex flex-col gap-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.02)] hover:border-[#0F4C3A]/30 transition-colors"
              >
                <span className="w-9 h-9 rounded-lg bg-[#F4F7F6] text-[#0F4C3A] border border-[#E2EBE7] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="space-y-1.5">
                  <h3 className="text-[15px] font-semibold text-slate-900 font-display leading-snug">
                    {title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Section 3: Refined 2-Column Editorial FAQ Section (mirrors FAQPage JSON-LD in index.html) */}
      <section aria-labelledby="faq-heading" className="bg-white">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 @4xl:grid-cols-12 gap-8 @4xl:gap-12 items-start">
            <div className="@4xl:col-span-4 @4xl:sticky @4xl:top-8 space-y-5">
              <div className="space-y-2.5">
                <p className="font-mono text-xs font-medium tracking-wider uppercase text-[#0F4C3A]">
                  FAQ
                </p>
                <h2
                  id="faq-heading"
                  className="text-2xl sm:text-[30px] font-bold tracking-tight text-slate-900 font-display leading-tight"
                >
                  Frequently asked questions
                </h2>
                <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
                  Quick answers about pricing, local browser privacy, taxes, multi-currency invoicing, and crisp PDF downloads.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 space-y-3">
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-900 font-display">
                    Still have a question?
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Send us feedback, report an issue, or request a new invoicing feature.
                  </p>
                </div>
                <a
                  href="/contact"
                  onClick={(e) => handleNav(e, '/contact')}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#0F4C3A] text-white text-xs sm:text-sm font-medium hover:bg-[#0B3A2C] transition-colors whitespace-nowrap"
                >
                  Contact us
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="@4xl:col-span-8 space-y-3">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openIndex === idx;
                const panelId = `faq-panel-${idx}`;
                const triggerId = `faq-trigger-${idx}`;
                return (
                  <div
                    key={item.question}
                    className={`rounded-xl border transition-colors ${
                      isOpen
                        ? 'border-[#0F4C3A]/35 bg-[#F6FAF8] shadow-[0_1px_2px_rgba(15,76,58,0.04)]'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <h3>
                      <button
                        id={triggerId}
                        type="button"
                        onClick={() => setOpenIndex(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        className="w-full px-4 sm:px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                      >
                        <span
                          className={`text-sm sm:text-[15px] font-semibold leading-snug ${
                            isOpen ? 'text-[#0F4C3A]' : 'text-slate-900'
                          }`}
                        >
                          {item.question}
                        </span>
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                            isOpen
                              ? 'bg-[#0F4C3A] text-white'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                          aria-hidden="true"
                        >
                          {isOpen ? (
                            <Minus className="w-3.5 h-3.5" />
                          ) : (
                            <Plus className="w-3.5 h-3.5" />
                          )}
                        </span>
                      </button>
                    </h3>
                    {isOpen && (
                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={triggerId}
                        className="px-4 sm:px-5 pb-4 sm:pb-5 sm:pr-14 text-sm text-slate-600 leading-relaxed"
                      >
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Secondary Reserved AdSense Slot (renders null until configured) */}
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8">
        <AdSlot slotId={SITE_CONFIG.adsense.slots.footerBanner} format="horizontal" />
      </div>

      {/* Crawl-friendly Grounded Footer with real href links */}
      <footer className="bg-[#F8FAFC] border-t border-slate-200">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-slate-200/80">
            <div className="md:col-span-6 lg:col-span-5 space-y-3">
              <a
                href="/"
                onClick={(e) => handleNav(e, '/')}
                className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight font-display text-slate-900"
              >
                <span className="w-7 h-7 rounded-md bg-[#0F4C3A] text-white flex items-center justify-center shrink-0">
                  <FolderKanban className="w-4 h-4" aria-hidden="true" />
                </span>
                {SITE_CONFIG.brandName}
              </a>
              <p className="text-sm text-slate-600 leading-relaxed max-w-sm">
                Free browser-based invoicing for freelancers and small businesses. Everything saves locally in your browser with no login or signup.
              </p>
            </div>

            <nav
              aria-label="Footer navigation"
              className="md:col-span-6 lg:col-span-7 grid grid-cols-2 gap-8 md:flex md:justify-end md:gap-16"
            >
              <div className="space-y-3">
                <p className="font-mono text-[11px] font-medium tracking-wider uppercase text-slate-400">
                  Pages
                </p>
                <ul className="space-y-2.5">
                  {productLinks.map((link) => (
                    <li key={link.path}>
                      <a
                        href={link.path}
                        onClick={(e) => handleNav(e, link.path)}
                        className="text-sm text-slate-600 hover:text-[#0F4C3A] transition-colors whitespace-nowrap"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <p className="font-mono text-[11px] font-medium tracking-wider uppercase text-slate-400">
                  Legal
                </p>
                <ul className="space-y-2.5">
                  {legalLinks.map((link) => (
                    <li key={link.path}>
                      <a
                        href={link.path}
                        onClick={(e) => handleNav(e, link.path)}
                        className="text-sm text-slate-600 hover:text-[#0F4C3A] transition-colors whitespace-nowrap"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </nav>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
            <p>
              &copy; {new Date().getFullYear()} {SITE_CONFIG.brandName}. All rights reserved.
            </p>
            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2.5">
              <span>Saved locally in your browser &middot; PDF &amp; print ready</span>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                &bull;
              </span>
              <span>
                Made with{' '}
                <span role="img" aria-label="love">
                  ❤️
                </span>{' '}
                by <span className="font-medium text-slate-700">Ayan</span>
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
