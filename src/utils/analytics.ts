import { SITE_CONFIG } from '../config/site';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GA_ID_PATTERN = /^G-[A-Z0-9]+$/i;
let initializedId = '';

function getMeasurementId(): string {
  const fromEnv = import.meta.env.VITE_GA_MEASUREMENT_ID;
  const candidate = (typeof fromEnv === 'string' ? fromEnv : '') || SITE_CONFIG.analytics.measurementId;
  const trimmed = candidate.trim();
  return GA_ID_PATTERN.test(trimmed) ? trimmed : '';
}

function ensureGaLoaded(id: string): void {
  if (typeof window === 'undefined' || initializedId === id) return;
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
}

/** Records a page view when a valid GA4 Measurement ID is configured; no-op otherwise. */
export function trackPageView(pagePath: string, pageTitle: string): void {
  const id = getMeasurementId();
  if (!id) return;
  ensureGaLoaded(id);
  window.gtag?.('event', 'page_view', {
    page_path: pagePath,
    page_title: pageTitle,
    page_location: window.location.href,
  });
}
