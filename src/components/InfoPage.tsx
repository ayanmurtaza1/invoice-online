import { useEffect, useState } from 'react';
import { Check, Copy, FolderKanban, Mail, Menu, X } from 'lucide-react';
import { FOOTER_LINKS, SITE_CONFIG, type AppRoute, type InfoRoute } from '../config/site';
import { ContactForm } from './ContactForm';

interface InfoPageProps {
  route: InfoRoute;
  onNavigate: (path: AppRoute) => void;
}

const HEADER_NAV_LINKS: { path: InfoRoute; label: string; shortLabel?: string }[] = [
  { path: '/about', label: 'About' },
  { path: '/privacy-policy', label: 'Privacy Policy', shortLabel: 'Privacy' },
  { path: '/terms-of-service', label: 'Terms of Service', shortLabel: 'Terms' },
  { path: '/contact', label: 'Contact' },
];

const PRODUCT_PATHS = new Set<AppRoute>(['/', '/about', '/contact']);
const LEGAL_PATHS = new Set<AppRoute>(['/privacy-policy', '/terms-of-service']);

export function InfoPage({ route, onNavigate }: InfoPageProps) {
  const [copied, setCopied] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [route]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: AppRoute) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  const handleCopyEmail = () => {
    navigator.clipboard
      ?.writeText(SITE_CONFIG.contactEmail)
      .then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {});
  };

  const productLinks = FOOTER_LINKS.filter((link) => PRODUCT_PATHS.has(link.path));
  const legalLinks = FOOTER_LINKS.filter((link) => LEGAL_PATHS.has(link.path));

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Sticky Site Header for secondary pages */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 no-print">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="inline-flex items-center gap-2.5 text-base sm:text-lg font-bold tracking-tight font-display text-slate-900 whitespace-nowrap shrink-0"
          >
            <span className="w-7 h-7 rounded-md bg-[#0F4C3A] text-white flex items-center justify-center shrink-0">
              <FolderKanban className="w-4 h-4" aria-hidden="true" />
            </span>
            {SITE_CONFIG.brandName}
          </a>

          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1 lg:gap-2">
            {HEADER_NAV_LINKS.map((link) => {
              const active = link.path === route;
              return (
                <a
                  key={link.path}
                  href={link.path}
                  onClick={(e) => handleLinkClick(e, link.path)}
                  aria-current={active ? 'page' : undefined}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#EDF4F1] text-[#0F4C3A]'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {link.shortLabel ? (
                    <>
                      <span className="lg:hidden">{link.shortLabel}</span>
                      <span className="hidden lg:inline">{link.label}</span>
                    </>
                  ) : (
                    link.label
                  )}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, '/')}
              className="hidden sm:inline-flex items-center justify-center px-3.5 py-2 rounded-lg bg-[#0F4C3A] text-white text-xs sm:text-sm font-medium hover:bg-[#0B3A2C] transition-colors whitespace-nowrap shrink-0"
            >
              Open Generator
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 -mr-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex justify-end no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full bg-white shadow-xl flex flex-col">
            <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200 shrink-0">
              <span className="inline-flex items-center gap-2 text-base font-bold tracking-tight font-display text-slate-900">
                <span className="w-6 h-6 rounded bg-[#0F4C3A] text-white flex items-center justify-center shrink-0">
                  <FolderKanban className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                {SITE_CONFIG.brandName}
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 -mr-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-4 border-b border-slate-100">
              <a
                href="/"
                onClick={(e) => handleLinkClick(e, '/')}
                className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#0F4C3A] text-white text-sm font-medium hover:bg-[#0B3A2C] transition-colors"
              >
                Open Invoice Generator
              </a>
            </div>

            <nav aria-label="Mobile navigation" className="flex-1 p-3 space-y-1 overflow-y-auto">
              {FOOTER_LINKS.map((link) => {
                const active = link.path === route;
                return (
                  <a
                    key={link.path}
                    href={link.path}
                    onClick={(e) => handleLinkClick(e, link.path)}
                    aria-current={active ? 'page' : undefined}
                    className={`block px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#EDF4F1] text-[#0F4C3A]'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
            </nav>

            <div className="px-5 py-4 border-t border-slate-200 text-xs text-slate-500">
              Saved locally in browser
            </div>
          </aside>
        </div>
      )}

      <main className="flex-1 max-w-[820px] w-full mx-auto px-4 sm:px-8 py-8 sm:py-12">

        {route === '/about' && (
          <article className="space-y-8 text-slate-700 leading-relaxed">
            <header className="space-y-3 pb-6 border-b border-slate-200">
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 font-display">
                About {SITE_CONFIG.brandName}
              </h1>
              <p className="text-base text-slate-600">
                A fast, free, browser-based invoice generator built for freelancers, agencies, contractors, and small businesses — with no login and no signup.
              </p>
            </header>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-slate-900 font-display">
                Simple invoicing without accounts or clutter
              </h2>
              <p className="text-sm sm:text-base">
                Most invoicing platforms lock basic PDF exports behind monthly subscriptions, mandatory account registration, or complex accounting dashboards. {SITE_CONFIG.brandName} takes the opposite approach: open the website, fill in your business and client details, calculate taxes and discounts automatically, and download a crisp, print-ready PDF invoice in under a minute.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-slate-900 font-display">
                Why everything is saved locally in your browser
              </h2>
              <p className="text-sm sm:text-base">
                Every invoice, client profile, saved service item, and payment record stays inside your own device&apos;s browser storage (<code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">localStorage</code>). We do not require a password, store your billing history on remote servers, or sell your customer list. Whenever you want to switch computers or keep an extra copy, you can export a full JSON backup or CSV spreadsheet in one click from Settings or Invoices.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-slate-900 font-display">
                What you can do with {SITE_CONFIG.brandName}
              </h2>
              <ul className="space-y-2.5 text-sm sm:text-base list-disc pl-5">
                <li>Build unlimited invoices with a real-time side-by-side desktop and mobile preview.</li>
                <li>Calculate exclusive or inclusive taxes (VAT, GST, sales tax) and flat or percentage discounts accurately.</li>
                <li>Switch between Executive, Minimal, and Classic templates with custom accent colors and your business logo.</li>
                <li>Invoice international clients in 9 currencies (USD, EUR, GBP, INR, CAD, AUD, JPY, SGD, AED).</li>
                <li>Add payment instructions and scannable payment QR codes directly onto your PDFs.</li>
                <li>Track Draft, Sent, Partial, Paid, and Overdue invoices with recorded payment history and CSV export.</li>
              </ul>
            </section>

            <section className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-slate-600">
                Ready to send your next bill? Start immediately with no registration.
              </p>
              <a
                href="/"
                onClick={(e) => handleLinkClick(e, '/')}
                className="px-4 py-2 text-xs font-medium text-white bg-[#0F4C3A] rounded-lg hover:bg-[#0B3A2C] transition-colors whitespace-nowrap"
              >
                Open Invoice Generator
              </a>
            </section>
          </article>
        )}

        {route === '/privacy-policy' && (
          <article className="space-y-8 text-slate-700 leading-relaxed">
            <header className="space-y-2 pb-6 border-b border-slate-200">
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 font-display">
                Privacy Policy
              </h1>
              <p className="text-xs font-mono text-slate-500">
                Last updated: {SITE_CONFIG.lastUpdated} · Applies to {SITE_CONFIG.brandName}
              </p>
            </header>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-slate-900 font-display">
                1. No account, no server-side invoice storage
              </h2>
              <p className="text-sm sm:text-base">
                {SITE_CONFIG.brandName} operates without user accounts, logins, or signups. All business details, logos, client contact records, catalog items, payment records, and invoices you create are saved locally in your browser using <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">localStorage</code>. Your invoice data is never transmitted to, stored on, or shared with our servers.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-slate-900 font-display">
                2. PDF generation and exports
              </h2>
              <p className="text-sm sm:text-base">
                PDF files, CSV reports, JSON backups, and payment QR codes are generated entirely client-side inside your web browser. Downloaded files go directly from your browser to your device.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-slate-900 font-display">
                3. Analytics, cookies, and future advertising (Google)
              </h2>
              <p className="text-sm sm:text-base">
                {SITE_CONFIG.brandName} uses Google Analytics to understand overall site traffic and improve performance. Google Analytics collects aggregated usage metrics (such as page views and device type) and does <strong>not</strong> receive the invoice details, client records, or amounts you save locally in your browser.
              </p>
              <p className="text-sm sm:text-base">
                To keep {SITE_CONFIG.brandName} free for everyone, we may also display third-party advertisements through Google AdSense in the future. Third-party vendors, including Google, use cookies to serve ads based on a user&apos;s prior visits to {SITE_CONFIG.brandName} or other websites.
              </p>
              <p className="text-sm sm:text-base">
                Google&apos;s use of advertising cookies enables it and its partners to serve ads to users based on their visit to this site and/or other sites on the internet. Users may opt out of personalized advertising anytime by visiting{' '}
                <a
                  href="https://adssettings.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0F4C3A] underline"
                >
                  Google Ads Settings
                </a>
                .
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-slate-900 font-display">
                4. External links and your data control
              </h2>
              <p className="text-sm sm:text-base">
                Invoices you create may contain payment links or email addresses that you choose to enter. We do not control the privacy practices of external websites linked inside your invoices. Because records live on your device, you can permanently delete them at any time by using the Reset option in Settings or clearing your browser&apos;s site data.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-slate-900 font-display">
                5. Changes and contact
              </h2>
              <p className="text-sm sm:text-base">
                We may update this Privacy Policy as features evolve.
                {SITE_CONFIG.contactEmail ? (
                  <>
                    {' '}
                    If you have questions about privacy on {SITE_CONFIG.brandName}, contact us at{' '}
                    <a
                      href={`mailto:${SITE_CONFIG.contactEmail}`}
                      className="text-[#0F4C3A] underline"
                    >
                      {SITE_CONFIG.contactEmail}
                    </a>
                    .
                  </>
                ) : (
                  <>
                    {' '}
                    Please revisit this page for future updates and contact details for{' '}
                    {SITE_CONFIG.brandName}.
                  </>
                )}
              </p>
            </section>
          </article>
        )}

        {route === '/terms-of-service' && (
          <article className="space-y-8 text-slate-700 leading-relaxed">
            <header className="space-y-2 pb-6 border-b border-slate-200">
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 font-display">
                Terms of Service
              </h1>
              <p className="text-xs font-mono text-slate-500">
                Last updated: {SITE_CONFIG.lastUpdated} · Applies to {SITE_CONFIG.brandName}
              </p>
            </header>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-slate-900 font-display">
                1. Acceptance of terms
              </h2>
              <p className="text-sm sm:text-base">
                By accessing or using {SITE_CONFIG.brandName}, you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, please discontinue use of the website.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-slate-900 font-display">
                2. Permitted use
              </h2>
              <p className="text-sm sm:text-base">
                {SITE_CONFIG.brandName} provides a free online invoice generator for legitimate business, freelance, and personal billing purposes. You agree not to misuse the service, generate fraudulent or deceptive invoices, interfere with site availability, or attempt to compromise site security.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-slate-900 font-display">
                3. Tax, legal, and calculation responsibility
              </h2>
              <p className="text-sm sm:text-base">
                While our calculator handles subtotals, discounts, inclusive/exclusive taxes, deposits, and balances with automated tests, {SITE_CONFIG.brandName} does not provide tax, legal, or accounting advice. You are solely responsible for verifying invoice numbers, tax IDs, rates, rounding rules, and legal compliance for your jurisdiction before issuing any invoice to a client.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-slate-900 font-display">
                4. Local storage and backups
              </h2>
              <p className="text-sm sm:text-base">
                Because there is no login or cloud account, your saved records live solely in your browser&apos;s local storage. Clearing browser history/cache, switching browsers, or losing a device may erase saved invoices. We recommend downloading regular JSON backups or PDF copies of important documents.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-slate-900 font-display">
                5. Disclaimer and limitation of liability
              </h2>
              <p className="text-sm sm:text-base">
                The service is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo; without warranties of any kind. To the fullest extent permitted by law, {SITE_CONFIG.brandName} shall not be liable for any indirect, incidental, or consequential damages, including lost revenue, tax penalties, or loss of locally stored data arising from use of the site.
              </p>
            </section>
          </article>
        )}

        {route === '/contact' && (
          <article className="space-y-8 text-slate-700 leading-relaxed">
            <header className="space-y-3 pb-6 border-b border-slate-200">
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 font-display">
                Contact {SITE_CONFIG.brandName}
              </h1>
              <p className="text-base text-slate-600">
                Questions, bug reports, feature ideas, or business inquiries for {SITE_CONFIG.brandName} — we are happy to hear from you.
              </p>
            </header>

            <ContactForm />

            {SITE_CONFIG.contactEmail && (
              <section className="p-6 rounded-xl border border-slate-200 bg-white space-y-4">
                <h2 className="text-lg font-semibold text-slate-900 font-display">Direct email</h2>
                <p className="text-sm text-slate-600">
                  Prefer your email app? Write to us directly and we aim to respond within 1–2 business days.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${SITE_CONFIG.contactEmail}?subject=InvoiceOnline%20Inquiry`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                    {SITE_CONFIG.contactEmail}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        Copy email
                      </>
                    )}
                  </button>
                </div>
              </section>
            )}

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-slate-900 font-display">
                Helpful details to include
              </h2>
              <ul className="space-y-2 text-sm sm:text-base list-disc pl-5">
                <li>Your browser and device type (for example, Chrome on Windows or Safari on iPhone).</li>
                <li>A short description of what happened or which feature you would like to see next.</li>
                <li>Please avoid sending sensitive client invoices or bank account numbers by email.</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-slate-900 font-display">Quick answers</h2>
              <p className="text-sm sm:text-base">
                Looking for help with local backups, tax settings, or PDF export? Visit the{' '}
                <a
                  href="/"
                  onClick={(e) => handleLinkClick(e, '/')}
                  className="text-[#0F4C3A] underline"
                >
                  {SITE_CONFIG.brandName} homepage
                </a>{' '}
                and scroll to the Frequently Asked Questions section below the invoice editor.
              </p>
            </section>
          </article>
        )}
      </main>

      {/* Shared Footer matching homepage */}
      <footer className="bg-[#F8FAFC] border-t border-slate-200 no-print">
        <div className="max-w-[1040px] mx-auto px-4 sm:px-8 py-10 sm:py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-slate-200/80">
            <div className="md:col-span-6 lg:col-span-5 space-y-3">
              <a
                href="/"
                onClick={(e) => handleLinkClick(e, '/')}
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
                  {productLinks.map((link) => {
                    const active = link.path === route;
                    return (
                      <li key={link.path}>
                        <a
                          href={link.path}
                          onClick={(e) => handleLinkClick(e, link.path)}
                          aria-current={active ? 'page' : undefined}
                          className={`text-sm transition-colors whitespace-nowrap ${
                            active
                              ? 'text-[#0F4C3A] font-medium'
                              : 'text-slate-600 hover:text-[#0F4C3A]'
                          }`}
                        >
                          {link.label}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="space-y-3">
                <p className="font-mono text-[11px] font-medium tracking-wider uppercase text-slate-400">
                  Legal
                </p>
                <ul className="space-y-2.5">
                  {legalLinks.map((link) => {
                    const active = link.path === route;
                    return (
                      <li key={link.path}>
                        <a
                          href={link.path}
                          onClick={(e) => handleLinkClick(e, link.path)}
                          aria-current={active ? 'page' : undefined}
                          className={`text-sm transition-colors whitespace-nowrap ${
                            active
                              ? 'text-[#0F4C3A] font-medium'
                              : 'text-slate-600 hover:text-[#0F4C3A]'
                          }`}
                        >
                          {link.label}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </nav>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
            <p>
              &copy; {new Date().getFullYear()} {SITE_CONFIG.brandName}. All rights reserved.
            </p>
            <p>Saved locally in your browser &middot; PDF &amp; print ready</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
