import type { PersistedState } from '../types/invoice';
import { createInitialState } from '../data/seed';

const STORAGE_KEY = 'invoiceonline_state_v3';

export function loadPersistedState(): PersistedState {
  if (typeof window === 'undefined') {
    return createInitialState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!parsed || typeof parsed !== 'object') return createInitialState();
    const initial = createInitialState();
    return {
      business: { ...initial.business, ...(parsed.business ?? {}) },
      settings: { ...initial.settings, ...(parsed.settings ?? {}) },
      clients: Array.isArray(parsed.clients) ? parsed.clients : [],
      catalog: Array.isArray(parsed.catalog) ? parsed.catalog : [],
      invoices: Array.isArray(parsed.invoices) ? parsed.invoices : [],
    };
  } catch {
    return createInitialState();
  }
}

export function savePersistedState(state: PersistedState): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function downloadTextFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
