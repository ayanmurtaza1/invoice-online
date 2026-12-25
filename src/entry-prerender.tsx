import { renderToString } from 'react-dom/server';
import App from './App';
import { GuidesPage } from './components/GuidesPage';
import { InfoPage } from './components/InfoPage';
import { PAGE_SEO, SITE_CONFIG, SITE_URL, type AppRoute, type InfoRoute, type StaticRoute } from './config/site';
import { findGuideBySlug, GUIDE_ARTICLES } from './data/guides';

export interface PrerenderedRoutePayload {
  route: AppRoute;
  html: string;
  title: string;
  description: string;
  canonicalUrl: string;
  ogType: 'website' | 'article';
  jsonLd?: string;
}

const noopNavigate = () => {};

export function getPrerenderRoutes(): AppRoute[] {
  return [
    '/',
    '/guides',
    ...GUIDE_ARTICLES.map((g) => `/guides/${g.slug}` as AppRoute),
    '/about',
    '/privacy-policy',
    '/terms-of-service',
    '/contact',
  ];
}

export function renderPrerenderRoute(route: AppRoute): PrerenderedRoutePayload {
  if (route === '/') {
    const meta = PAGE_SEO['/'];
    return {
      route,
      html: renderToString(<App initialRoute="/" />),
      title: meta.title,
      description: meta.description,
      canonicalUrl: `${SITE_URL}/`,
      ogType: 'website',
    };
  }

  if (route === '/guides' || route.startsWith('/guides/')) {
    const slug = route.startsWith('/guides/') ? route.slice('/guides/'.length) : '';
    const article = slug ? findGuideBySlug(slug) : undefined;
    const html = renderToString(
      <GuidesPage route={route as '/guides' | `/guides/${string}`} onNavigate={noopNavigate} />
    );

    if (article) {
      const canonicalUrl = `${SITE_URL}/guides/${article.slug}`;
      const jsonLd = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Article',
            headline: article.title,
            description: article.metaDescription,
            datePublished: article.publishedDate,
            dateModified: article.updatedDate,
            mainEntityOfPage: canonicalUrl,
            author: { '@type': 'Organization', name: SITE_CONFIG.brandName },
            publisher: { '@type': 'Organization', name: SITE_CONFIG.brandName },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
              { '@type': 'ListItem', position: 2, name: 'Guides', item: `${SITE_URL}/guides` },
              { '@type': 'ListItem', position: 3, name: article.title, item: canonicalUrl },
            ],
          },
        ],
      });

      return {
        route,
        html,
        title: article.metaTitle,
        description: article.metaDescription,
        canonicalUrl,
        ogType: 'article',
        jsonLd,
      };
    }

    const meta = PAGE_SEO['/guides'];
    const canonicalUrl = `${SITE_URL}/guides`;
    const jsonLd = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: meta.title,
      description: meta.description,
      url: canonicalUrl,
      hasPart: GUIDE_ARTICLES.map((g) => ({
        '@type': 'Article',
        headline: g.title,
        url: `${SITE_URL}/guides/${g.slug}`,
      })),
    });

    return {
      route,
      html,
      title: meta.title,
      description: meta.description,
      canonicalUrl,
      ogType: 'website',
      jsonLd,
    };
  }

  const meta = PAGE_SEO[route as StaticRoute];
  return {
    route,
    html: renderToString(<InfoPage route={route as InfoRoute} onNavigate={noopNavigate} />),
    title: meta.title,
    description: meta.description,
    canonicalUrl: `${SITE_URL}${route}`,
    ogType: 'website',
  };
}
