import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS, FOOTER_LINKS, SITE_CONFIG, type AppRoute } from '../config/site';
import { AdSlot } from './AdSlot';

interface SeoContentSectionProps {
  onNavigate: (path: AppRoute) => void;
}

const STEPS = [
  {
    num: '01',
    title: 'Enter sender and client details',
    text: 'Add your business name, logo, tax ID, and address once in Settings. Select saved clients from your directory for one-click billing.',
  },
  {
    num: '02',
    title: 'Add items, taxes, and discounts',
    text: 'Insert services or products with quantities and rates, toggle taxable rows, apply a percentage or flat discount, and see totals update live.',
  },
  {
    num: '03',
    title: 'Export PDF or track payments',
    text: 'Download a sharp vector PDF with optional payment QR codes, print directly, or save to your Invoices list to track partial and overdue balances.',
  },
];

const HIGHLIGHTS = [
  'No login or signup — everything stays saved locally in your browser',
  'Automatic subtotal, discount, tax, and balance due math',
  'Exclusive and inclusive VAT, GST, or sales tax support',
  'Three clean templates: Executive, Minimal, and Classic',
  'Nine currencies with localized number formatting',
  'Client directory, reusable item catalog, CSV and JSON backup',
];

export function SeoContentSection({ onNavigate }: SeoContentSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, path: AppRoute) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="no-print border-t border-slate-200 bg-white">
      <div className="max-w-[1040px] mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-14">
        {/* Reserved AdSense Slot (hidden cleanly until approved & configured) */}
        <AdSlot slotId={SITE_CONFIG.adsense.slots.belowWorkspace} format="auto" />

        {/* How it works */}
        <section aria-labelledby="how-it-works-heading" className="space-y-6">
          <div className="max-w-2xl">
            <h2
              id="how-it-works-heading"
              className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 font-display"
            >
              How to create a professional invoice online
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Generate clean, accurate invoices in seconds with no login or signup required. Everything is saved locally in your browser and exports cleanly to PDF or print.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-2">
            {STEPS.map((step) => (
              <div key={step.num} className="space-y-2">
                <p className="font-mono text-xs font-medium text-[#0F4C3A]">{step.num}.</p>
                <h3 className="text-sm font-semibold text-slate-900 font-display">{step.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{step.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Key Features */}
        <section
          aria-labelledby="features-heading"
          className="pt-10 border-t border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
        >
          <div className="md:col-span-4">
            <h2
              id="features-heading"
              className="text-lg font-bold tracking-tight text-slate-900 font-display"
            >
              Everything needed for everyday billing
            </h2>
          </div>
          <ul className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm text-slate-600">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="pb-3 border-b border-slate-100">
                {item}
              </li>
            ))}
          </ul>
        </section>

        {/* FAQ Accordion (mirrors FAQPage JSON-LD in index.html) */}
        <section aria-labelledby="faq-heading" className="pt-10 border-t border-slate-200 space-y-6">
          <h2 id="faq-heading" className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 font-display">
            Frequently asked questions
          </h2>

          <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left text-sm font-medium text-slate-900 hover:text-[#0F4C3A] transition-colors"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-4 pr-8 text-sm text-slate-600 leading-relaxed">{item.answer}</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Secondary Reserved AdSense Slot */}
        <AdSlot slotId={SITE_CONFIG.adsense.slots.footerBanner} format="horizontal" />

        {/* Crawl-friendly Legal Footer with real href links */}
        <footer className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            &copy; {new Date().getFullYear()} {SITE_CONFIG.brandName}
          </p>
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.path}
                href={link.path}
                onClick={(e) => handleNav(e, link.path)}
                className="hover:text-slate-900 transition-colors whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </footer>
      </div>
    </div>
  );
}
