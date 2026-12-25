import {
  FileText,
  FolderKanban,
  Package,
  PanelLeftClose,
  Plus,
  ReceiptText,
  Settings,
  Users,
  X,
} from 'lucide-react';
import type { NavView } from '../types/invoice';
import { SITE_CONFIG } from '../config/site';
import { AdSlot } from './AdSlot';

interface SidebarProps {
  activeView: NavView;
  onSelectView: (view: NavView) => void;
  onNewInvoice: () => void;
  invoiceCount: number;
  clientCount: number;
  catalogCount: number;
  overdueCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  desktopOpen: boolean;
  onCloseDesktop: () => void;
}

const NAV_ITEMS: { id: NavView; label: string; Icon: typeof FileText }[] = [
  { id: 'editor', label: 'Editor', Icon: ReceiptText },
  { id: 'invoices', label: 'Invoices', Icon: FileText },
  { id: 'clients', label: 'Clients', Icon: Users },
  { id: 'catalog', label: 'Catalog', Icon: Package },
  { id: 'settings', label: 'Settings', Icon: Settings },
];

export function Sidebar({
  activeView,
  onSelectView,
  onNewInvoice,
  invoiceCount,
  clientCount,
  catalogCount,
  overdueCount,
  mobileOpen,
  onCloseMobile,
  desktopOpen,
  onCloseDesktop,
}: SidebarProps) {
  const counts: Record<NavView, string | null> = {
    editor: null,
    invoices: String(invoiceCount),
    clients: String(clientCount),
    catalog: String(catalogCount),
    settings: null,
  };

  const navContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 select-none">
      <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200 shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelectView('editor');
            onCloseMobile();
          }}
          className="text-lg font-bold tracking-tight text-slate-900 font-display whitespace-nowrap shrink-0 flex items-center gap-2.5"
        >
          <span className="w-7 h-7 rounded-md bg-[#0F4C3A] text-white flex items-center justify-center shrink-0">
            <FolderKanban className="w-4 h-4" aria-hidden="true" />
          </span>
          {SITE_CONFIG.brandName}
        </button>
        <button
          type="button"
          onClick={onCloseDesktop}
          aria-label="Hide sidebar"
          title="Hide sidebar"
          className="hidden lg:inline-flex p-2 -mr-2 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors"
        >
          <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 -mr-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="px-4 pt-5 pb-3">
        <button
          type="button"
          onClick={() => {
            onNewInvoice();
            onCloseMobile();
          }}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F4C3A] text-white text-sm font-medium hover:bg-[#0B3A2C] active:scale-[0.99] transition-all whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          New Invoice
        </button>
      </div>

      <nav aria-label="Primary navigation" className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeView === id;
          const countText = counts[id];
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                onSelectView(id);
                onCloseMobile();
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-[#EDF4F1] text-[#0F4C3A]'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon
                  className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#0F4C3A]' : 'text-slate-400'}`}
                  aria-hidden="true"
                />
                {label}
              </span>
              {countText !== null && (
                <span
                  className={`font-mono text-xs tabular-nums ${
                    isActive ? 'text-[#0F4C3A]/85' : 'text-slate-500'
                  }`}
                >
                  {countText}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Desktop-only future AdSense rectangle slot (stays hidden until configured) */}
      <div className="hidden lg:block px-3 pb-3 shrink-0">
        <AdSlot
          slotId={SITE_CONFIG.adsense.slots.sidebarRect}
          format="rectangle"
          className="my-0"
        />
      </div>

      <div className="px-5 py-4 border-t border-slate-200 text-xs text-slate-500">
        {overdueCount > 0 ? (
          <button
            type="button"
            onClick={() => {
              onSelectView('invoices');
              onCloseMobile();
            }}
            className="text-left w-full hover:text-slate-900 transition-colors"
          >
            <span className="font-medium text-red-700 tabular-nums">
              {overdueCount} overdue {overdueCount === 1 ? 'invoice' : 'invoices'}
            </span>
            <span className="block mt-0.5 text-slate-500">Saved locally in browser</span>
          </button>
        ) : (
          <span className="block text-slate-500">Saved locally in browser</span>
        )}
      </div>
    </div>
  );

  return (
    <>
      {desktopOpen && (
        <aside className="hidden lg:block w-60 shrink-0 h-screen sticky top-0 no-print">
          {navContent}
        </aside>
      )}

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[82vw] h-full shadow-xl">{navContent}</aside>
        </div>
      )}
    </>
  );
}
