import type { AppRoute, InfoRoute } from '../config/site';
import { findGuideBySlug } from '../data/guides';

export const INFO_ROUTES = new Set<string>([
  '/about',
  '/privacy-policy',
  '/terms-of-service',
  '/contact',
]);

export function resolveAppRoute(pathname: string): AppRoute {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  if (cleaned === '/') return '/';
  if (cleaned === '/guides') return '/guides';
  if (cleaned.startsWith('/guides/')) {
    const slug = cleaned.slice('/guides/'.length);
    if (!slug || slug.includes('/')) return '/404';
    return findGuideBySlug(slug) ? (`/guides/${slug}` as AppRoute) : '/404';
  }
  return INFO_ROUTES.has(cleaned) ? (cleaned as InfoRoute) : '/404';
}
