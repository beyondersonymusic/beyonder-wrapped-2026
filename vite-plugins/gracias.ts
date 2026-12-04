import type { Connect, Plugin } from 'vite';

/**
 * Presentación independiente «Gracias 2026 | Beyonder» (documento HTML propio en gracias-2026-beyonder/).
 * `vite dev` y `vite preview` no resuelven /gracias-2026-beyonder (sin barra final) a su index.html y caerían al
 * fallback SPA del hub: se reescribe aquí, igual que hace vercel.json en producción.
 */
const ROUTE = '/gracias-2026-beyonder';

export function graciasPage(): Plugin {
  const rewrite: Connect.NextHandleFunction = (req, _res, next) => {
    const [pathname, query] = (req.url ?? '').split('?');
    if (pathname === ROUTE || pathname === ROUTE + '/') {
      req.url = `${ROUTE}/index.html${query ? '?' + query : ''}`;
    }
    next();
  };
  return {
    name: 'gracias-page',
    configureServer(server) {
      server.middlewares.use(rewrite);
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewrite);
    },
  };
}
