import { BookOpen, FileQuestion, ArrowRight } from 'lucide-react';
import type { AppRoute } from '../config/site';
import { SiteFooter, SiteHeader } from './SiteChrome';

interface NotFoundPageProps {
  requestedPath: string;
  onNavigate: (path: AppRoute) => void;
}

export function NotFoundPage({ requestedPath, onNavigate }: NotFoundPageProps) {
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: AppRoute) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F8]">
      <SiteHeader currentRoute="/404" onNavigate={onNavigate} />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12 sm:py-20">
        <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-7 sm:p-10 text-center shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div className="mx-auto mb-5 w-12 h-12 rounded-xl bg-[#EDF4F1] text-[#0F4C3A] flex items-center justify-center">
            <FileQuestion className="w-6 h-6" aria-hidden="true" />
          </div>

          <p className="inline-block font-mono text-xs font-semibold uppercase tracking-wider text-[#0F4C3A] bg-[#EDF4F1] px-2.5 py-1 rounded-md mb-3">
            Error 404
          </p>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 font-display mb-3">
            Page not found
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-7">
            The address{' '}
            <span className="font-mono text-xs bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded break-all">
              {requestedPath}
            </span>{' '}
            does not exist or may have moved. Head back to create an invoice or read our invoicing guides.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, '/')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0F4C3A] rounded-lg hover:bg-[#0B3A2C] transition-colors whitespace-nowrap"
            >
              Open Invoice Generator
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href="/guides"
              onClick={(e) => handleLinkClick(e, '/guides')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 text-slate-500" aria-hidden="true" />
              Browse Invoicing Guides
            </a>
          </div>
        </div>
      </main>

      <SiteFooter currentRoute="/404" onNavigate={onNavigate} />
    </div>
  );
}
