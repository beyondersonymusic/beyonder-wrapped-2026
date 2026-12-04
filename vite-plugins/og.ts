import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { SEO_BY_ROUTE, SEO_PAGES, applySeo, resolveSiteUrl } from '../src/data/seo';

/**
 * Metadatos Open Graph en el HTML inicial de cada ruta (los crawlers de WhatsApp, Slack, etc. no ejecutan
 * JavaScript). Tras el build, genera dist/<ruta>/index.html a partir de dist/index.html con title,
 * description, og:* y twitter:* propios y URLs absolutas. Los datos viven en src/data/seo.ts.
 *
 * Dominio: SITE_URL, o VERCEL_PROJECT_PRODUCTION_URL (lo define Vercel en el build), o el nombre del
 * proyecto. En desarrollo se usa http://localhost:5173.
 */
export function ogPages(): Plugin {
  let outDir = 'dist';
  let root = process.cwd();
  let command: 'build' | 'serve' = 'build';
  return {
    name: 'wrapped-og-pages',
    configResolved(config) {
      outDir = config.build.outDir;
      root = config.root;
      command = config.command;
    },
    transformIndexHtml(html, ctx) {
      // Solo el documento del hub/Wrapped; la presentación /gracias-2026-beyonder lleva sus propios metadatos.
      if (ctx.path !== '/index.html') return html;
      const site = command === 'serve' ? 'http://localhost:5173' : resolveSiteUrl(process.env);
      return applySeo(html, SEO_BY_ROUTE['/'], site);
    },
    // `vite preview` no resuelve directorios sin barra final: replica los rewrites de vercel.json
    // (/usl → /usl/index.html) para que el preview local sirva los mismos documentos que producción.
    configurePreviewServer(server) {
      const routes = new Set(SEO_PAGES.filter((p) => p.route !== '/').map((p) => p.route));
      server.middlewares.use((req, _res, next) => {
        const [pathname, query] = (req.url ?? '').split('?');
        if (routes.has(pathname)) req.url = `${pathname}/index.html${query ? '?' + query : ''}`;
        next();
      });
    },
    closeBundle() {
      if (command !== 'build') return;
      const site = resolveSiteUrl(process.env);
      const dist = path.resolve(root, outDir);
      const indexFile = path.join(dist, 'index.html');
      const base = fs.readFileSync(indexFile, 'utf8');
      for (const page of SEO_PAGES) {
        const html = applySeo(base, page, site);
        if (page.route === '/') {
          fs.writeFileSync(indexFile, html);
          continue;
        }
        const dir = path.join(dist, page.route.slice(1));
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, 'index.html'), html);
      }
      // eslint-disable-next-line no-console
      console.log(`[og] ${SEO_PAGES.length} documentos con metadatos (${site})`);
    },
  };
}
