import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FolderKanban, Menu, PanelLeftOpen, Plus } from 'lucide-react';
import type {
  BusinessProfile,
  CatalogItem,
  Client,
  Invoice,
  InvoiceSettings,
  NavView,
  PersistedState,
} from './types/invoice';
import {
  OG_IMAGE_URL,
  PAGE_SEO,
  SITE_CONFIG,
  SITE_URL,
  type AppRoute,
  type InfoRoute,
  type StaticRoute,
} from './config/site';
import { createInitialState } from './data/seed';
import {
  buildInvoicesCsv,
  calculateInvoiceTotals,
  createEmptyInvoice,
  createId,
  formatCurrency,
  generateNextInvoiceNumber,
  resolveInvoiceStatus,
  validateInvoice,
  type InvoiceValidationErrors,
} from './utils/invoiceMath';
import { downloadTextFile, loadPersistedState, savePersistedState } from './utils/storage';
import { resolveAppRoute } from './utils/routes';
import { trackPageView } from './utils/analytics';
import { Sidebar } from './components/Sidebar';
import { InvoiceEditor } from './components/InvoiceEditor';
import { InvoicePreview } from './components/InvoicePreview';
import { SeoContentSection } from './components/SeoContentSection';

// Code-split secondary views so initial landing paint stays fast and lightweight
const InvoicesView = lazy(() =>
  import('./components/InvoicesView').then((m) => ({ default: m.InvoicesView }))
);
const ClientsView = lazy(() =>
  import('./components/ClientsView').then((m) => ({ default: m.ClientsView }))
);
const CatalogView = lazy(() =>
  import('./components/CatalogView').then((m) => ({ default: m.CatalogView }))
);
const SettingsView = lazy(() =>
  import('./components/SettingsView').then((m) => ({ default: m.SettingsView }))
);
const InfoPage = lazy(() =>
  import('./components/InfoPage').then((m) => ({ default: m.InfoPage }))
);
const GuidesPage = lazy(() =>
  import('./components/GuidesPage').then((m) => ({ default: m.GuidesPage }))
);
const NotFoundPage = lazy(() =>
  import('./components/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

function readAppRoute(): AppRoute {
  if (typeof window === 'undefined') return '/';
  return resolveAppRoute(window.location.pathname);
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function ViewFallback() {
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-12 text-sm text-slate-500">
      Loading...
    </div>
  );
}

const SIDEBAR_PREF_KEY = 'invoiceonline_sidebar_open';

function readDesktopSidebarPref(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(SIDEBAR_PREF_KEY) !== 'false';
  } catch {
    return true;
  }
}

export default function App({ initialRoute }: { initialRoute?: AppRoute } = {}) {
  const [state, setState] = useState<PersistedState>(() => loadPersistedState());
  const [route, setRoute] = useState<AppRoute>(() => initialRoute ?? readAppRoute());
  const [activeView, setActiveView] = useState<NavView>('editor');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState<boolean>(() =>
    readDesktopSidebarPref()
  );

  const [draft, setDraft] = useState<Invoice>(
    () => state.invoices[0] ?? createEmptyInvoice(state.business, state.settings, [])
  );
  const [isDirty, setIsDirty] = useState(false);
  const [validationErrors, setValidationErrors] = useState<InvoiceValidationErrors>({});
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_PREF_KEY, String(desktopSidebarOpen));
    } catch {
      // Ignore storage quota or privacy mode errors
    }
  }, [desktopSidebarOpen]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const handlePopState = () => setRoute(readAppRoute());
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (route === '/404') {
      document.title = `404 Page Not Found – ${SITE_CONFIG.brandName}`;
      upsertMeta('name', 'robots', 'noindex, nofollow');
      upsertMeta(
        'name',
        'description',
        'The page you requested could not be found on InvoiceOnline.'
      );
      return;
    }

    upsertMeta('name', 'robots', 'index, follow, max-image-preview:large');

    // Individual guide articles set their own SEO metadata, JSON-LD, and analytics inside GuidesPage
    if (route.startsWith('/guides/')) {
      return;
    }
    const meta = PAGE_SEO[route as StaticRoute];
    const canonicalUrl = `${SITE_URL}${route === '/' ? '/' : route}`;
    document.title = meta.title;
    upsertMeta('name', 'description', meta.description);
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', OG_IMAGE_URL);
    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);
    upsertMeta('name', 'twitter:image', OG_IMAGE_URL);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
    trackPageView(route, meta.title);
  }, [route]);

  const navigate = useCallback((nextPath: AppRoute) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute(nextPath);
    setMobileMenuOpen(false);
    if (nextPath === '/') {
      setActiveView('editor');
    }
    window.scrollTo({ top: 0 });
  }, []);

  const existingSavedIds = useMemo(
    () => new Set(state.invoices.map((i) => i.id)),
    [state.invoices]
  );

  const overdueCount = useMemo(
    () => state.invoices.filter((inv) => resolveInvoiceStatus(inv) === 'overdue').length,
    [state.invoices]
  );

  const handleNewInvoice = useCallback(
    (prefillClient?: Client) => {
      const existingNums = state.invoices.map((i) => i.invoiceNumber);
      const nextInv = createEmptyInvoice(state.business, state.settings, existingNums);
      if (prefillClient) {
        nextInv.clientId = prefillClient.id;
        nextInv.billTo = {
          name: prefillClient.name,
          email: prefillClient.email,
          phone: prefillClient.phone,
          address: prefillClient.address,
          taxId: prefillClient.taxId,
        };
      }
      setDraft(nextInv);
      setIsDirty(false);
      setValidationErrors({});
      setActiveView('editor');
    },
    [state.business, state.invoices, state.settings]
  );

  const handleDraftChange = useCallback((updated: Invoice) => {
    setDraft(updated);
    setIsDirty(true);
    setValidationErrors({});
  }, []);

  const handleSaveDraft = useCallback(() => {
    const errors = validateInvoice(draft);
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      showToast('Please fix the highlighted fields.');
      return;
    }

    const exists = state.invoices.some((i) => i.id === draft.id);
    const savedCopy: Invoice = { ...draft, updatedAt: new Date().toISOString() };

    setState((prev) => {
      const nextInvoices = exists
        ? prev.invoices.map((i) => (i.id === savedCopy.id ? savedCopy : i))
        : [savedCopy, ...prev.invoices];

      const { nextSequence } = generateNextInvoiceNumber(
        prev.settings.invoicePrefix,
        prev.settings.nextSequence,
        nextInvoices.map((i) => i.invoiceNumber)
      );

      return {
        ...prev,
        invoices: nextInvoices,
        settings: {
          ...prev.settings,
          nextSequence: Math.max(prev.settings.nextSequence, nextSequence),
        },
      };
    });

    setDraft(savedCopy);
    setIsDirty(false);
    setValidationErrors({});
    showToast(exists ? `Saved ${savedCopy.invoiceNumber}` : `Created ${savedCopy.invoiceNumber}`);
  }, [draft, showToast, state.invoices]);

  const handleEditInvoice = useCallback((invoice: Invoice) => {
    setDraft(invoice);
    setIsDirty(false);
    setValidationErrors({});
    setActiveView('editor');
  }, []);

  const handleDuplicateInvoice = useCallback(
    (source: Invoice) => {
      const existingNums = state.invoices.map((i) => i.invoiceNumber);
      const { invoiceNumber } = generateNextInvoiceNumber(
        state.settings.invoicePrefix,
        state.settings.nextSequence,
        existingNums
      );
      const nowIso = new Date().toISOString();
      const copy: Invoice = {
        ...source,
        id: createId('inv'),
        invoiceNumber,
        status: 'draft',
        payments: [],
        depositAmount: 0,
        items: source.items.map((li) => ({ ...li, id: createId('li') })),
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setDraft(copy);
      setIsDirty(true);
      setValidationErrors({});
      setActiveView('editor');
      showToast(`Duplicated as ${invoiceNumber}`);
    },
    [showToast, state.invoices, state.settings]
  );

  const handleUpdateInvoice = useCallback(
    (updated: Invoice) => {
      setState((prev) => ({
        ...prev,
        invoices: prev.invoices.map((i) => (i.id === updated.id ? updated : i)),
      }));
      if (draft.id === updated.id) {
        setDraft(updated);
      }
      showToast(`Updated ${updated.invoiceNumber}`);
    },
    [draft.id, showToast]
  );

  const handleDeleteInvoice = useCallback(
    (id: string) => {
      setState((prev) => {
        const remaining = prev.invoices.filter((i) => i.id !== id);
        if (draft.id === id) {
          const fallback =
            remaining[0] ??
            createEmptyInvoice(prev.business, prev.settings, remaining.map((i) => i.invoiceNumber));
          setDraft(fallback);
          setIsDirty(false);
        }
        return { ...prev, invoices: remaining };
      });
      showToast('Invoice deleted');
    },
    [draft.id, showToast]
  );

  // Dynamically load jsPDF only when user clicks PDF export for faster initial load
  const handleDownloadPdf = useCallback(
    async (invoice: Invoice) => {
      setIsExportingPdf(true);
      try {
        const { exportInvoicePdf } = await import('./utils/pdfExport');
        await exportInvoicePdf(invoice);
        showToast(`Downloaded ${invoice.invoiceNumber || 'invoice'}.pdf`);
      } catch {
        showToast('Could not export PDF. Try Print → Save as PDF.');
      } finally {
        setIsExportingPdf(false);
      }
    },
    [showToast]
  );

  const handleCopySummary = useCallback(() => {
    const totals = calculateInvoiceTotals(draft);
    const lines = [
      `Invoice ${draft.invoiceNumber || 'DRAFT'}`,
      `From: ${draft.from.name || '—'}`,
      `Bill To: ${draft.billTo.name || '—'}`,
      `Issue Date: ${draft.issueDate} | Due Date: ${draft.dueDate}`,
      `Total: ${formatCurrency(totals.grandTotal, draft.currency)}`,
      `Balance Due: ${formatCurrency(totals.balanceDue, draft.currency)}`,
    ];
    if (draft.paymentLink) lines.push(`Pay online: ${draft.paymentLink}`);
    navigator.clipboard
      ?.writeText(lines.join('\n'))
      .then(() => showToast('Summary copied to clipboard'))
      .catch(() => showToast('Unable to access clipboard'));
  }, [draft, showToast]);

  const handleSaveClient = useCallback(
    (client: Client) => {
      setState((prev) => {
        const exists = prev.clients.some((c) => c.id === client.id);
        return {
          ...prev,
          clients: exists
            ? prev.clients.map((c) => (c.id === client.id ? client : c))
            : [client, ...prev.clients],
        };
      });
      showToast(`Saved client ${client.name}`);
    },
    [showToast]
  );

  const handleDeleteClient = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        clients: prev.clients.filter((c) => c.id !== id),
      }));
      showToast('Client removed');
    },
    [showToast]
  );

  const handleSaveCatalogItem = useCallback(
    (item: CatalogItem) => {
      setState((prev) => {
        const exists = prev.catalog.some((c) => c.id === item.id);
        return {
          ...prev,
          catalog: exists
            ? prev.catalog.map((c) => (c.id === item.id ? item : c))
            : [item, ...prev.catalog],
        };
      });
      showToast(`Saved ${item.name}`);
    },
    [showToast]
  );

  const handleDeleteCatalogItem = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        catalog: prev.catalog.filter((c) => c.id !== id),
      }));
      showToast('Catalog item removed');
    },
    [showToast]
  );

  const handleAddCatalogToDraft = useCallback(
    (item: CatalogItem) => {
      setDraft((prev) => {
        const newLine = {
          id: createId('li'),
          description: item.name,
          details: item.description,
          sku: item.sku,
          unit: item.unit,
          quantity: 1,
          rate: item.rate,
          discountPercent: 0,
          taxable: item.taxable,
        };
        const isOnlyEmpty =
          prev.items.length === 1 && !prev.items[0].description.trim() && prev.items[0].rate === 0;
        return {
          ...prev,
          items: isOnlyEmpty ? [newLine] : [...prev.items, newLine],
          updatedAt: new Date().toISOString(),
        };
      });
      setIsDirty(true);
      setActiveView('editor');
      showToast(`Added "${item.name}" to draft`);
    },
    [showToast]
  );

  const handleSaveBusiness = useCallback((business: BusinessProfile) => {
    setState((prev) => ({ ...prev, business }));
  }, []);

  const handleSaveSettings = useCallback((settings: InvoiceSettings) => {
    setState((prev) => ({ ...prev, settings }));
  }, []);

  const handleExportCsv = useCallback(() => {
    const csv = buildInvoicesCsv(state.invoices);
    downloadTextFile(csv, 'invoiceonline-records.csv', 'text/csv;charset=utf-8;');
    showToast('Exported invoices CSV');
  }, [showToast, state.invoices]);

  const handleExportBackup = useCallback(() => {
    downloadTextFile(
      JSON.stringify(state, null, 2),
      'invoiceonline-backup.json',
      'application/json;charset=utf-8;'
    );
    showToast('Backup JSON exported');
  }, [showToast, state]);

  const handleImportBackup = useCallback(
    (imported: PersistedState) => {
      setState(imported);
      if (imported.invoices[0]) {
        setDraft(imported.invoices[0]);
        setIsDirty(false);
      }
      showToast('Backup restored');
    },
    [showToast]
  );

  const handleClearAllData = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
    setDraft(createEmptyInvoice(fresh.business, fresh.settings, []));
    setIsDirty(false);
    setValidationErrors({});
    showToast('All local data cleared');
  }, [showToast]);

  if (route === '/404') {
    const requestedPath = typeof window !== 'undefined' ? window.location.pathname : '/404';
    return (
      <Suspense fallback={<ViewFallback />}>
        <NotFoundPage requestedPath={requestedPath} onNavigate={navigate} />
      </Suspense>
    );
  }

  if (route === '/guides' || route.startsWith('/guides/')) {
    return (
      <Suspense fallback={<ViewFallback />}>
        <GuidesPage route={route as '/guides' | `/guides/${string}`} onNavigate={navigate} />
      </Suspense>
    );
  }

  if (route !== '/') {
    return (
      <Suspense fallback={<ViewFallback />}>
        <InfoPage route={route as InfoRoute} onNavigate={navigate} />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F6F7F8] text-[#111827]">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        onNewInvoice={() => handleNewInvoice()}
        invoiceCount={state.invoices.length}
        clientCount={state.clients.length}
        catalogCount={state.catalog.length}
        overdueCount={overdueCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        desktopOpen={desktopSidebarOpen}
        onCloseDesktop={() => setDesktopSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Compact Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between gap-4 no-print">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="p-2 -ml-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-base font-bold tracking-tight font-display text-slate-900 flex items-center gap-2 whitespace-nowrap">
            <span className="w-6 h-6 rounded bg-[#0F4C3A] text-white flex items-center justify-center">
              <FolderKanban className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
            {SITE_CONFIG.brandName}
          </span>
          <button
            type="button"
            onClick={() => handleNewInvoice()}
            aria-label="Create new invoice"
            className="p-2 -mr-2 rounded-lg text-[#0F4C3A] hover:bg-[#EDF4F1]"
          >
            <Plus className="w-5 h-5" />
          </button>
        </header>

        <main className="flex-1 min-w-0 no-print">
          {activeView === 'editor' && (
            <>
              <InvoiceEditor
                invoice={draft}
                clients={state.clients}
                catalog={state.catalog}
                isSaved={existingSavedIds.has(draft.id)}
                isDirty={isDirty}
                validationErrors={validationErrors}
                onChange={handleDraftChange}
                onSave={handleSaveDraft}
                onDownloadPdf={() => handleDownloadPdf(draft)}
                onPrint={() => window.print()}
                onDuplicate={() => handleDuplicateInvoice(draft)}
                onCopySummary={handleCopySummary}
                isExportingPdf={isExportingPdf}
                showSidebarToggle={!desktopSidebarOpen}
                onShowSidebar={() => setDesktopSidebarOpen(true)}
              />
              <SeoContentSection onNavigate={navigate} />
            </>
          )}

          {activeView !== 'editor' && (
            <>
              {!desktopSidebarOpen && (
                <div className="hidden lg:flex items-center gap-3 px-8 h-14 bg-white border-b border-slate-200 sticky top-0 z-20 no-print">
                  <button
                    type="button"
                    onClick={() => setDesktopSidebarOpen(true)}
                    aria-label="Show sidebar"
                    title="Show sidebar"
                    className="p-1.5 -ml-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                  >
                    <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="text-sm font-bold tracking-tight font-display text-slate-900">
                    {SITE_CONFIG.brandName}
                  </span>
                </div>
              )}
              <Suspense fallback={<ViewFallback />}>
              {activeView === 'invoices' && (
                <InvoicesView
                  invoices={state.invoices}
                  defaultCurrency={state.settings.defaultCurrency}
                  onNewInvoice={() => handleNewInvoice()}
                  onEditInvoice={handleEditInvoice}
                  onDuplicateInvoice={handleDuplicateInvoice}
                  onDeleteInvoice={handleDeleteInvoice}
                  onUpdateInvoice={handleUpdateInvoice}
                  onDownloadPdf={handleDownloadPdf}
                  onExportCsv={handleExportCsv}
                />
              )}

              {activeView === 'clients' && (
                <ClientsView
                  clients={state.clients}
                  invoices={state.invoices}
                  defaultCurrency={state.settings.defaultCurrency}
                  onSaveClient={handleSaveClient}
                  onDeleteClient={handleDeleteClient}
                  onCreateInvoiceForClient={(c) => handleNewInvoice(c)}
                />
              )}

              {activeView === 'catalog' && (
                <CatalogView
                  catalog={state.catalog}
                  defaultCurrency={state.settings.defaultCurrency}
                  onSaveItem={handleSaveCatalogItem}
                  onDeleteItem={handleDeleteCatalogItem}
                  onAddToActiveInvoice={handleAddCatalogToDraft}
                />
              )}

              {activeView === 'settings' && (
                <SettingsView
                  business={state.business}
                  settings={state.settings}
                  onSaveBusiness={handleSaveBusiness}
                  onSaveSettings={handleSaveSettings}
                  onExportBackup={handleExportBackup}
                  onImportBackup={handleImportBackup}
                  onClearAllData={handleClearAllData}
                />
              )}
            </Suspense>
            </>
          )}
        </main>
      </div>

      {/* Print-only clean paper surface */}
      <div className="hidden print-only-container">
        <InvoicePreview invoice={draft} id="printable-invoice" />
      </div>


      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-xs font-medium shadow-lg no-print"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
