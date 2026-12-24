declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let lastTrackedPath = '';

/** Pushes SPA route transitions into Google Tag Manager's dataLayer. */
export function trackPageView(pagePath: string, pageTitle: string): void {
  if (typeof window === 'undefined' || lastTrackedPath === pagePath) return;
  lastTrackedPath = pagePath;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: 'page_view',
    page_path: pagePath,
    page_title: pageTitle,
    page_location: window.location.href,
  });
}
