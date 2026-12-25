import { useEffect, useState } from 'react';
import { FolderKanban, Menu, X } from 'lucide-react';
import { FOOTER_LINKS, SITE_CONFIG, type AppRoute, type StaticRoute } from '../config/site';

interface SiteChromeProps {
  currentRoute: AppRoute;
  onNavigate: (path: AppRoute) => void;
}

const HEADER_NAV_LINKS: { path: StaticRoute; label: string; shortLabel?: string }[] = [
  { path: '/guides', label: 'Guides' },
  { path: '/about', label: 'About' },
  { path: '/privacy-policy', label: 'Privacy Policy', shortLabel: 'Privacy' },
  { path: '/terms-of-service', label: 'Terms of Service', shortLabel: 'Terms' },
  { path: '/contact', label: 'Contact' },
];

const PRODUCT_PATHS = new Set<StaticRoute>(['/', '/guides', '/about', '/contact']);
const LEGAL_PATHS = new Set<StaticRoute>(['/privacy-policy', '/terms-of-service']);

function isRouteActive(linkPath: StaticRoute, currentRoute: AppRoute): boolean {
  if (linkPath === '/guides') {
    return currentRoute === '/guides' || currentRoute.startsWith('/guides/');
  }
  return linkPath === currentRoute;
}

export function SiteHeader({ currentRoute, onNavigate }: SiteChromeProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentRoute]);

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

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 no-print">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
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

          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1 lg:gap-1.5">
            {HEADER_NAV_LINKS.map((link) => {
              const active = isRouteActive(link.path, currentRoute);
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
                const active = isRouteActive(link.path, currentRoute);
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
    </>
  );
}

export function SiteFooter({ currentRoute, onNavigate }: SiteChromeProps) {
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: AppRoute) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  const productLinks = FOOTER_LINKS.filter((link) => PRODUCT_PATHS.has(link.path));
  const legalLinks = FOOTER_LINKS.filter((link) => LEGAL_PATHS.has(link.path));

  return (
    <footer className="bg-[#F8FAFC] border-t border-slate-200 no-print">
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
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
              <p className="font-mono text-[11px] font-medium tracking-wider uppercase text-slate-600">
                Pages
              </p>
              <ul className="space-y-2.5">
                {productLinks.map((link) => {
                  const active = isRouteActive(link.path, currentRoute);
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
              <p className="font-mono text-[11px] font-medium tracking-wider uppercase text-slate-600">
                Legal
              </p>
              <ul className="space-y-2.5">
                {legalLinks.map((link) => {
                  const active = isRouteActive(link.path, currentRoute);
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
  );
}
