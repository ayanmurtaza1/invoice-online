import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { build, defineConfig } from 'vite';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function applyPrerenderMetadata(
  template: string,
  payload: {
    route: string;
    html: string;
    title: string;
    description: string;
    canonicalUrl: string;
    ogType: 'website' | 'article';
    jsonLd?: string;
  }
): string {
  const safeTitle = escapeHtml(payload.title);
  const safeDescription = escapeHtml(payload.description);
  const safeCanonical = escapeHtml(payload.canonicalUrl);

  let out = template.replace('<div id="root"></div>', `<div id="root">${payload.html}</div>`);

  if (payload.route === '/') {
    return out;
  }

  out = out
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${safeDescription}" />`
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${safeCanonical}" />`
    )
    .replace(
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:type" content="${payload.ogType}" />`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:url" content="${safeCanonical}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${safeDescription}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${safeDescription}" />`
    );

  if (payload.jsonLd) {
    out = out.replace(
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script id="guides-route-jsonld" type="application/ld+json">${payload.jsonLd}</script>`
    );
  } else {
    out = out.replace(/<!-- Structured Data \(Schema\.org\) -->\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, '');
  }

  return out;
}

export default defineConfig(() => {
  return {
    envPrefix: ['VITE_', 'ADSENSE_'],
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error || process.env.INVOICE_SSR_BUILD === '1') {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
      {
        name: 'prerender-static-routes',
        apply: 'build',
        async closeBundle(error?: Error): Promise<void> {
          if (error || process.env.INVOICE_SSR_BUILD === '1') {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const templatePath = path.join(distDir, 'index.html');
          if (!fs.existsSync(templatePath)) {
            return;
          }

          const ssrOutDir = path.resolve(__dirname, '.vite-ssr-tmp');
          const template = fs.readFileSync(templatePath, 'utf8');
          process.env.INVOICE_SSR_BUILD = '1';

          try {
            await build({
              configFile: false,
              envPrefix: ['VITE_', 'ADSENSE_'],
              plugins: [react(), tailwindcss()],
              resolve: {
                dedupe: ['react', 'react-dom'],
                alias: { '@': path.resolve(__dirname, '.') },
              },
              build: {
                ssr: path.resolve(__dirname, 'src/entry-prerender.tsx'),
                outDir: ssrOutDir,
                emptyOutDir: true,
                rollupOptions: {
                  output: { format: 'esm', entryFileNames: 'entry-prerender.mjs' },
                },
              },
              logLevel: 'silent',
            });

            const ssrModulePath = path.join(ssrOutDir, 'entry-prerender.mjs');
            const mod = (await import(pathToFileURL(ssrModulePath).href)) as {
              getPrerenderRoutes: () => string[];
              renderPrerenderRoute: (route: string) => {
                route: string;
                html: string;
                title: string;
                description: string;
                canonicalUrl: string;
                ogType: 'website' | 'article';
                jsonLd?: string;
              };
            };

            for (const route of mod.getPrerenderRoutes()) {
              const payload = mod.renderPrerenderRoute(route);
              const renderedHtml = applyPrerenderMetadata(template, payload);
              const targetFile =
                route === '/'
                  ? path.join(distDir, 'index.html')
                  : path.join(distDir, route.replace(/^\//, ''), 'index.html');
              fs.mkdirSync(path.dirname(targetFile), { recursive: true });
              fs.writeFileSync(targetFile, renderedHtml, 'utf8');
            }
          } finally {
            delete process.env.INVOICE_SSR_BUILD;
            fs.rmSync(ssrOutDir, { recursive: true, force: true });
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
