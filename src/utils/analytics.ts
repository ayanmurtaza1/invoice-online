import { SITE_CONFIG } from '../config/site';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GA_ID_PATTERN = /^G-[A-Z0-9]+$/i;
let initializedId = '';
let lastTrackedPath = '';

function getMeasurementId(): string {
  const fromEnv = import.meta.env.VITE_GA_MEASUREMENT_ID;
  const candidate =
    (typeof fromEnv === 'string' ? fromEnv : '') || SITE_CONFIG.analytics.measurementId;
  const trimmed = candidate.trim();
  return GA_ID_PATTERN.test(trimmed) ? trimmed : '';
}

function ensureGaLoaded(id: string): boolean {
  if (typeof window === 'undefined') return false;

  // Detect tag already installed in index.html so we do not double-load or duplicate the first view
  const existingScript = document.querySelector<HTMLScriptElement>(
    'script[src*="googletagmanager.com/gtag/js"]'
  );
  if (existingScript && typeof window.gtag === 'function') {
    if (!initializedId) {
      initializedId = id;
      lastTrackedPath = window.location.pathname;
      return true; // Initial page_view was already sent by gtag('config', ...) in index.html
    }
    return false;
  }

  if (initializedId === id) return false;
  initializedId = id;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', id, { send_page_view: false });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
  return false;
}

/** Records SPA route page views when a valid GA4 Measurement ID is configured. */
export function trackPageView(pagePath: string, pageTitle: string): void {
  const id = getMeasurementId();
  if (!id) return;

  const skipInitialView = ensureGaLoaded(id);
  if (skipInitialView || lastTrackedPath === pagePath) {
    lastTrackedPath = pagePath;
    return;
  }

  lastTrackedPath = pagePath;
  window.gtag?.('event', 'page_view', {
    page_path: pagePath,
    page_title: pageTitle,
    page_location: window.location.href,
  });
}
