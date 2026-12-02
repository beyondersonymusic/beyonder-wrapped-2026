/**
 * Metadatos por ruta (title, description, Open Graph y Twitter). Fuente única para:
 *  - el HTML estático que genera vite-plugins/og.ts en el build (los crawlers de WhatsApp, Slack, etc. no
 *    ejecutan JavaScript, así que no basta con modificar document.head desde React), y
 *  - la prueba e2e de metadatos.
 * Español por defecto. Sin dependencias del navegador: se importa también desde Node.
 */
export const SITE_NAME = 'Beyonder Wrapped 2026';
export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

export interface PageSeo {
  /** Ruta pública: '/' o '/usl'… */
  route: string;
  /** Slug de la imagen /assets/og/<slug>.png */
  image: string;
  title: string;
  description: string;
  /** Texto alternativo de la imagen. */
  imageAlt: string;
}

const regional = (
  route: string,
  image: string,
  name: string,
  titleName: string,
  extra = '',
): PageSeo => ({
  route,
  image,
  title: `${titleName} | ${SITE_NAME}`,
  description: `El Wrapped 2026 de ${name}: ${extra || 'un año de grandes ideas, música y experiencias junto a Beyonder.'}`,
  imageAlt: `Beyonder Wrapped 2026 — ${name}`,
});

export const SEO_PAGES: PageSeo[] = [
  {
    route: '/',
    image: 'hub',
    title: SITE_NAME,
    description:
      'Celebremos todo lo que construimos juntos. Descubre los proyectos, momentos y logros que marcaron nuestro 2026.',
    imageAlt: 'Beyonder Wrapped 2026',
  },
  regional('/usl', 'usl', 'US Latin', 'US Latin'),
  regional('/mexico', 'mexico', 'México', 'México'),
  regional('/cac', 'cac', 'Centroamérica y Caribe', 'CAC'),
  regional('/5020', '5020', '5020 Records', '5020 Records'),
  regional('/chile', 'chile', 'Chile', 'Chile'),
  regional('/argentina', 'argentina', 'Argentina', 'Argentina'),
  regional(
    '/lreg',
    'lreg',
    'la Oficina Regional (LREG)',
    'Oficina Regional (LREG)',
    'el trabajo conjunto de las seis regiones y Beyonder durante 2026.',
  ),
];

export const SEO_BY_ROUTE: Record<string, PageSeo> = Object.fromEntries(
  SEO_PAGES.map((p) => [p.route, p]),
);

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const SEO_START = '<!--seo:start-->';
export const SEO_END = '<!--seo:end-->';

/** Bloque <head> con title, description, Open Graph y Twitter (URLs absolutas). */
export function renderSeoBlock(page: PageSeo, siteUrl: string): string {
  const url = siteUrl.replace(/\/+$/, '') + (page.route === '/' ? '/' : page.route);
  const image = `${siteUrl.replace(/\/+$/, '')}/assets/og/${page.image}.png?v=2`;
  const t = esc(page.title);
  const d = esc(page.description);
  return [
    SEO_START,
    `<title>${t}</title>`,
    `<meta name="description" content="${d}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}" />`,
    `<meta property="og:locale" content="es_MX" />`,
    `<meta property="og:locale:alternate" content="en_US" />`,
    `<meta property="og:title" content="${t}" />`,
    `<meta property="og:description" content="${d}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:type" content="image/png" />`,
    `<meta property="og:image:width" content="${OG_WIDTH}" />`,
    `<meta property="og:image:height" content="${OG_HEIGHT}" />`,
    `<meta property="og:image:alt" content="${esc(page.imageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${t}" />`,
    `<meta name="twitter:description" content="${d}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    SEO_END,
  ].join('\n    ');
}

/** Sustituye el bloque marcado de un index.html por los metadatos de una página. */
export function applySeo(html: string, page: PageSeo, siteUrl: string): string {
  const re = new RegExp(`${SEO_START}[\\s\\S]*?${SEO_END}`);
  if (!re.test(html))
    throw new Error('index.html no contiene el bloque <!--seo:start-->…<!--seo:end-->');
  return html.replace(re, () => renderSeoBlock(page, siteUrl));
}

/** URL pública del sitio: SITE_URL, el dominio de producción de Vercel o el nombre del proyecto. */
export function resolveSiteUrl(env: Record<string, string | undefined>): string {
  const explicit = env.SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, '');
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;
  return 'https://beyonder-wrapped-2026-theta.vercel.app';
}
