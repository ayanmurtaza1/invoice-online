import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, Lightbulb } from 'lucide-react';
import {
  findGuideBySlug,
  GUIDE_ARTICLES,
  GUIDE_CATEGORIES,
  type GuideArticle,
  type GuideCategory,
} from '../data/guides';
import { OG_IMAGE_URL, PAGE_SEO, SITE_CONFIG, SITE_URL, type AppRoute } from '../config/site';
import { trackPageView } from '../utils/analytics';
import { SiteFooter, SiteHeader } from './SiteChrome';

interface GuidesPageProps {
  route: '/guides' | `/guides/${string}`;
  onNavigate: (path: AppRoute) => void;
}

const JSON_LD_SCRIPT_ID = 'guides-route-jsonld';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(url: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function GuidesPage({ route, onNavigate }: GuidesPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | GuideCategory>('All');

  const slug = route.startsWith('/guides/') ? route.slice('/guides/'.length).replace(/\/+$/, '') : '';
  const activeArticle: GuideArticle | undefined = slug ? findGuideBySlug(slug) : undefined;

  const filteredArticles = useMemo(() => {
    if (selectedCategory === 'All') return GUIDE_ARTICLES;
    return GUIDE_ARTICLES.filter((a) => a.category === selectedCategory);
  }, [selectedCategory]);

  const relatedArticles = useMemo(() => {
    if (!activeArticle) return [];
    const sameCat = GUIDE_ARTICLES.filter(
      (a) => a.slug !== activeArticle.slug && a.category === activeArticle.category
    );
    const others = GUIDE_ARTICLES.filter(
      (a) => a.slug !== activeArticle.slug && a.category !== activeArticle.category
    );
    return [...sameCat, ...others].slice(0, 3);
  }, [activeArticle]);

  // Dynamic per-guide SEO metadata + Schema.org JSON-LD (Article + BreadcrumbList)
  useEffect(() => {
    const baseUrl = SITE_URL;

    if (activeArticle) {
      const url = `${baseUrl}/guides/${activeArticle.slug}`;
      document.title = activeArticle.metaTitle;
      upsertMeta('name', 'description', activeArticle.metaDescription);
      upsertMeta('property', 'og:type', 'article');
      upsertMeta('property', 'og:title', activeArticle.metaTitle);
      upsertMeta('property', 'og:description', activeArticle.metaDescription);
      upsertMeta('property', 'og:url', url);
      upsertMeta('property', 'og:image', OG_IMAGE_URL);
      upsertMeta('name', 'twitter:title', activeArticle.metaTitle);
      upsertMeta('name', 'twitter:description', activeArticle.metaDescription);
      upsertMeta('name', 'twitter:image', OG_IMAGE_URL);
      setCanonical(url);
      trackPageView(`/guides/${activeArticle.slug}`, activeArticle.metaTitle);

      const schema = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Article',
            headline: activeArticle.title,
            description: activeArticle.metaDescription,
            datePublished: activeArticle.publishedDate,
            dateModified: activeArticle.updatedDate,
            mainEntityOfPage: url,
            author: { '@type': 'Organization', name: SITE_CONFIG.brandName },
            publisher: { '@type': 'Organization', name: SITE_CONFIG.brandName },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
              { '@type': 'ListItem', position: 2, name: 'Guides', item: `${baseUrl}/guides` },
              { '@type': 'ListItem', position: 3, name: activeArticle.title, item: url },
            ],
          },
        ],
      };

      let script = document.getElementById(JSON_LD_SCRIPT_ID) as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement('script');
        script.id = JSON_LD_SCRIPT_ID;
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(schema);
    } else {
      const meta = PAGE_SEO['/guides'];
      const url = `${baseUrl}/guides`;
      document.title = meta.title;
      upsertMeta('name', 'description', meta.description);
      upsertMeta('property', 'og:type', 'website');
      upsertMeta('property', 'og:title', meta.title);
      upsertMeta('property', 'og:description', meta.description);
      upsertMeta('property', 'og:url', url);
      upsertMeta('property', 'og:image', OG_IMAGE_URL);
      upsertMeta('name', 'twitter:title', meta.title);
      upsertMeta('name', 'twitter:description', meta.description);
      upsertMeta('name', 'twitter:image', OG_IMAGE_URL);
      setCanonical(url);

      const schema = {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: meta.title,
        description: meta.description,
        url,
        hasPart: GUIDE_ARTICLES.map((g) => ({
          '@type': 'Article',
          headline: g.title,
          url: `${baseUrl}/guides/${g.slug}`,
        })),
      };

      let script = document.getElementById(JSON_LD_SCRIPT_ID) as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement('script');
        script.id = JSON_LD_SCRIPT_ID;
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(schema);
    }

    return () => {
      document.getElementById(JSON_LD_SCRIPT_ID)?.remove();
      upsertMeta('property', 'og:type', 'website');
    };
  }, [activeArticle]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: AppRoute) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SiteHeader currentRoute={route} onNavigate={onNavigate} />

      <main className="flex-1">
        {!slug || !activeArticle ? (
          /* Guides Index Hub */
          <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10 sm:space-y-12">
            <header className="max-w-2xl space-y-3">
              <p className="font-mono text-xs font-medium tracking-wider uppercase text-[#0F4C3A]">
                Guides &amp; Resources
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 font-display leading-tight">
                Practical invoicing guides for freelancers and small businesses
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Straightforward, actionable reads on invoice structure, tax modes, payment terms, overdue reminders, and cross-border billing.
              </p>
            </header>

            {/* Category filter bar */}
            <div
              role="group"
              aria-label="Filter guides by topic"
              className="flex items-center gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 border-b border-slate-200"
            >
              {GUIDE_CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    aria-pressed={active}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#0F4C3A] text-white'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {slug && !activeArticle && (
              <p
                role="status"
                className="px-4 py-3 rounded-lg bg-amber-50 border border-amber-200 text-xs sm:text-sm text-amber-800"
              >
                That guide link could not be found. Browse all available guides below.
              </p>
            )}

            {/* Article cards grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {filteredArticles.map((article) => {
                const href = `/guides/${article.slug}` as AppRoute;
                return (
                  <article
                    key={article.slug}
                    className="group h-full rounded-2xl border border-slate-200 bg-white p-6 flex flex-col gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.02)] hover:border-[#0F4C3A]/35 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-3 text-[11px] font-mono">
                      <span className="uppercase tracking-wider font-medium text-[#0F4C3A]">
                        {article.category}
                      </span>
                      <span className="text-slate-400 whitespace-nowrap">{article.readTime}</span>
                    </div>

                    <div className="space-y-2 flex-1">
                      <h2 className="text-base sm:text-[17px] font-bold tracking-tight text-slate-900 font-display leading-snug group-hover:text-[#0F4C3A] transition-colors">
                        <a href={href} onClick={(e) => handleLinkClick(e, href)}>
                          {article.title}
                        </a>
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed">{article.excerpt}</p>
                    </div>

                    <div className="pt-2 border-t border-slate-100">
                      <a
                        href={href}
                        onClick={(e) => handleLinkClick(e, href)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F4C3A] hover:underline whitespace-nowrap"
                      >
                        Read guide
                        <ArrowRight
                          className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Clean closing CTA banner */}
            <section className="rounded-2xl border border-[#CFE2DA] bg-[#F4F9F7] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="space-y-1.5 max-w-xl">
                <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 font-display">
                  Ready to create your next invoice?
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Apply these tips directly in {SITE_CONFIG.brandName}—free, saved locally in your browser, with instant PDF export.
                </p>
              </div>
              <a
                href="/"
                onClick={(e) => handleLinkClick(e, '/')}
                className="self-start sm:self-center inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F4C3A] text-white text-sm font-semibold hover:bg-[#0B3A2C] transition-colors whitespace-nowrap shrink-0"
              >
                Open Invoice Generator
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </section>
          </div>
        ) : (
          /* Single Guide Article Reader */
          <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14">
            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="mb-8 flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-slate-500"
            >
              <a
                href="/"
                onClick={(e) => handleLinkClick(e, '/')}
                className="hover:text-[#0F4C3A] transition-colors"
              >
                Home
              </a>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
              <a
                href="/guides"
                onClick={(e) => handleLinkClick(e, '/guides')}
                className="hover:text-[#0F4C3A] transition-colors"
              >
                Guides
              </a>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
              <span className="text-slate-700 font-medium">{activeArticle.category}</span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Article Content */}
              <article className="lg:col-span-8 space-y-10 min-w-0">
                <header className="space-y-4 pb-8 border-b border-slate-200">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-slate-500">
                    <span className="uppercase tracking-wider font-medium text-[#0F4C3A]">
                      {activeArticle.category}
                    </span>
                    <span>{activeArticle.readTime}</span>
                    <span>Updated {activeArticle.updatedDate}</span>
                  </div>
                  <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 font-display leading-tight">
                    {activeArticle.title}
                  </h1>
                  <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                    {activeArticle.excerpt}
                  </p>
                </header>

                {activeArticle.sections.map((section) => (
                  <section key={section.id} id={section.id} className="scroll-mt-24 space-y-4">
                    <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 font-display leading-snug">
                      {section.heading}
                    </h2>

                    {section.paragraphs.map((p, idx) => (
                      <p key={idx} className="text-sm sm:text-base text-slate-700 leading-relaxed">
                        {p}
                      </p>
                    ))}

                    {section.bullets && (
                      <ul className="space-y-2.5 pt-1">
                        {section.bullets.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-sm sm:text-base text-slate-700 leading-relaxed"
                          >
                            <CheckCircle2
                              className="w-4 h-4 text-[#0F4C3A] shrink-0 mt-1"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {section.table && (() => {
                      const hasProseCells = section.table.rows.some((row) =>
                        row.slice(1).some((cell) => cell.length > 20)
                      );
                      return (
                        <>
                          {/* Stacked key-value cards on narrow phones to prevent clipping */}
                          <div className="sm:hidden space-y-2.5">
                            {section.table.rows.map((row, rowIdx) => (
                              <div
                                key={rowIdx}
                                className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5"
                              >
                                <div className="text-sm font-semibold text-slate-900 pb-2 border-b border-slate-100">
                                  {row[0]}
                                </div>
                                <dl className={hasProseCells ? 'space-y-2.5' : 'space-y-2'}>
                                  {section.table!.headers.slice(1).map((header, offset) => {
                                    const cell = row[offset + 1];
                                    return hasProseCells ? (
                                      <div key={header} className="space-y-0.5 text-xs leading-relaxed">
                                        <dt className="text-slate-500 font-medium">{header}</dt>
                                        <dd className="text-slate-900">{cell}</dd>
                                      </div>
                                    ) : (
                                      <div
                                        key={header}
                                        className="flex items-start justify-between gap-4 text-xs leading-relaxed"
                                      >
                                        <dt className="text-slate-500 font-medium shrink-0 max-w-[55%]">
                                          {header}
                                        </dt>
                                        <dd className="text-slate-900 font-medium tabular-nums text-right">
                                          {cell}
                                        </dd>
                                      </div>
                                    );
                                  })}
                                </dl>
                              </div>
                            ))}
                          </div>

                          {/* Standard table on tablet and desktop */}
                          <div className="hidden sm:block overflow-x-auto rounded-xl border border-slate-200 bg-white">
                            <table className="w-full text-left border-collapse text-sm">
                              <thead>
                                <tr className="bg-[#F8FAFC] border-b border-slate-200">
                                  {section.table.headers.map((header) => (
                                    <th
                                      key={header}
                                      className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap"
                                    >
                                      {header}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {section.table.rows.map((row, rowIdx) => (
                                  <tr key={rowIdx}>
                                    {row.map((cell, cellIdx) => (
                                      <td
                                        key={cellIdx}
                                        className={`px-4 py-3 text-slate-700 leading-relaxed ${
                                          cellIdx === 0 ? 'font-medium text-slate-900' : 'tabular-nums'
                                        }`}
                                      >
                                        {cell}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </>
                      );
                    })()}

                    {section.tip && (
                      <aside className="rounded-xl border border-[#CFE2DA] bg-[#F4F9F7] p-4 sm:p-5 flex items-start gap-3">
                        <Lightbulb
                          className="w-4 h-4 text-[#0F4C3A] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <p className="text-sm text-slate-700 leading-relaxed">
                          <span className="font-semibold text-[#0F4C3A]">Tip: </span>
                          {section.tip}
                        </p>
                      </aside>
                    )}
                  </section>
                ))}

                <div className="pt-8 border-t border-slate-200">
                  <a
                    href="/guides"
                    onClick={(e) => handleLinkClick(e, '/guides')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F4C3A] hover:underline"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    Back to all guides
                  </a>
                </div>
              </article>

              {/* Sticky TOC + Generator CTA */}
              <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
                <nav
                  aria-label="On this page"
                  className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 space-y-3"
                >
                  <p className="font-mono text-[11px] font-medium tracking-wider uppercase text-slate-500">
                    On this page
                  </p>
                  <ul className="space-y-2">
                    {activeArticle.sections.map((section) => (
                      <li key={section.id}>
                        <a
                          href={`#${section.id}`}
                          className="block text-sm text-slate-600 hover:text-[#0F4C3A] transition-colors leading-snug"
                        >
                          {section.heading}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>

                <div className="rounded-xl border border-[#CFE2DA] bg-[#F4F9F7] p-5 space-y-3">
                  <h2 className="text-sm font-bold text-slate-900 font-display">
                    Create a PDF invoice free
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    No login or signup. Auto tax and discount math, 9 currencies, and instant PDF export.
                  </p>
                  <a
                    href="/"
                    onClick={(e) => handleLinkClick(e, '/')}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F4C3A] text-white text-sm font-semibold hover:bg-[#0B3A2C] transition-colors"
                  >
                    Open Invoice Generator
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </aside>
            </div>

            {/* Related Guides */}
            {relatedArticles.length > 0 && (
              <section
                aria-labelledby="related-guides-heading"
                className="mt-14 pt-10 border-t border-slate-200 space-y-6"
              >
                <h2
                  id="related-guides-heading"
                  className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 font-display"
                >
                  Related guides
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {relatedArticles.map((item) => {
                    const href = `/guides/${item.slug}` as AppRoute;
                    return (
                      <article
                        key={item.slug}
                        className="group rounded-xl border border-slate-200 bg-white p-5 flex flex-col gap-3 hover:border-[#0F4C3A]/35 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                          <span className="uppercase tracking-wider font-medium text-[#0F4C3A]">
                            {item.category}
                          </span>
                          <span className="text-slate-400">{item.readTime}</span>
                        </div>
                        <h3 className="text-sm sm:text-[15px] font-bold text-slate-900 font-display leading-snug group-hover:text-[#0F4C3A] transition-colors flex-1">
                          <a href={href} onClick={(e) => handleLinkClick(e, href)}>
                            {item.title}
                          </a>
                        </h3>
                        <a
                          href={href}
                          onClick={(e) => handleLinkClick(e, href)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F4C3A] hover:underline whitespace-nowrap"
                        >
                          Read guide
                          <ArrowRight className="w-3 h-3" aria-hidden="true" />
                        </a>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      <SiteFooter currentRoute={route} onNavigate={onNavigate} />
    </div>
  );
}
