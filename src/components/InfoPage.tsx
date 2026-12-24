import { useState } from 'react';
import { ArrowLeft, Check, Copy, Mail } from 'lucide-react';
import { FOOTER_LINKS, SITE_CONFIG, type AppRoute, type InfoRoute } from '../config/site';

interface InfoPageProps {
  route: InfoRoute;
  onNavigate: (path: AppRoute) => void;
}

export function InfoPage({ route, onNavigate }: InfoPageProps) {
  const [copied, setCopied] = useState(false);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: AppRoute) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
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

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <div className="flex-1 max-w-[820px] w-full mx-auto px-4 sm:px-8 py-8 sm:py-12">
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center justify-between gap-4">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F4C3A] hover:underline whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            Back to Invoice Generator
          </a>
        </nav>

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
                3. Cookies and third-party advertising (Google AdSense)
              </h2>
              <p className="text-sm sm:text-base">
                To keep {SITE_CONFIG.brandName} free for everyone, we may display third-party advertisements through Google AdSense in the future. Third-party vendors, including Google, use cookies to serve ads based on a user&apos;s prior visits to {SITE_CONFIG.brandName} or other websites.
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

            <section className="p-6 rounded-xl border border-slate-200 bg-slate-50/70 space-y-4">
              <h2 className="text-lg font-semibold text-slate-900 font-display">Email support</h2>
              {SITE_CONFIG.contactEmail ? (
                <>
                  <p className="text-sm text-slate-600">
                    Send us an email directly. We review messages regularly and aim to respond within 1–2 business days.
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={`mailto:${SITE_CONFIG.contactEmail}?subject=InvoiceOnline%20Inquiry`}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#0F4C3A] rounded-lg hover:bg-[#0B3A2C] transition-colors whitespace-nowrap"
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
                </>
              ) : (
                <p className="text-sm text-slate-600">
                  Our direct support email will be listed here once {SITE_CONFIG.brandName} connects its custom domain. In the meantime, check the FAQ on the homepage for quick answers about local browser storage, taxes, and PDF exports.
                </p>
              )}
            </section>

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
      </div>

      {/* Shared Footer */}
      <footer className="border-t border-slate-200 bg-slate-50/60 no-print">
        <div className="max-w-[820px] mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            &copy; {new Date().getFullYear()} {SITE_CONFIG.brandName}
          </p>
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-5">
            {FOOTER_LINKS.map((link) => {
              const active = link.path === route;
              return (
                <a
                  key={link.path}
                  href={link.path}
                  onClick={(e) => handleLinkClick(e, link.path)}
                  aria-current={active ? 'page' : undefined}
                  className={`transition-colors whitespace-nowrap ${
                    active ? 'text-[#0F4C3A] font-medium' : 'hover:text-slate-900'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>
        </div>
      </footer>
    </div>
  );
}
