/**
 * Analítica centralizada (GA4 vía gtag.js, sin dependencias). Reglas:
 *  - Solo en producción real (no localhost ni Preview): exige VITE_GA_MEASUREMENT_ID (configurada solo en
 *    Production en Vercel). Sin la variable no se inicializa nada y todas las llamadas son no-ops.
 *  - Respeta Global Privacy Control y Do Not Track (no se inicializa). No hay banner de consentimiento: ver
 *    docs/PROGRESS.md (revisión legal pendiente para visitantes de regiones que exijan consentimiento previo).
 *  - Sin datos personales: nunca se envían nombres de destinatarios de stickers, correos ni parámetros de URL.
 *  - page_view manual (send_page_view:false): desactivar «Cambios de página según eventos del historial del
 *    navegador» en la medición mejorada para no duplicar vistas.
 *  - Nunca lanza: cualquier error de analítica se ignora.
 */
export type RegionKey = 'hub' | 'usl' | 'mexico' | 'cac' | '5020' | 'chile' | 'argentina' | 'lreg';

export interface EventParams {
  section_name?: string;
  scroll_percent?: number;
  /** No usar `campaign_name`: GA4 lo reserva para la atribución de tráfico (se envía como `cn`, no como parámetro). */
  campaign_title?: string;
  artist_name?: string;
  carousel_name?: string;
  interaction_type?: string;
  target_region?: string;
  download_type?: string;
  share_platform?: string;
  track_name?: string;
}

export type EventName =
  | 'wrapped_start'
  | 'scroll_depth'
  | 'section_view'
  | 'wrapped_complete'
  | 'campaign_click'
  | 'carousel_interaction'
  | 'region_click'
  | 'cross_sell_click'
  | 'sticker_download'
  | 'achievement_download'
  | 'share_click'
  | 'music_play'
  | 'music_pause'
  | 'language_change';

const REGIONS: RegionKey[] = ['hub', 'usl', 'mexico', 'cac', '5020', 'chile', 'argentina', 'lreg'];
export const MEASUREMENT_ID = (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim();

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

const ctx: { region: RegionKey | null; language: string } = { region: null, language: 'es' };
let ready = false;
let started = false;
/** Umbrales / secciones / finalización ya registrados en la visita actual (se reinicia al cambiar de región). */
const seen = new Set<string>();
/**
 * La etiqueta de Google de la propiedad envía por sí sola un page_view en la carga inicial (también con
 * send_page_view:false e incluso sin gtag('config'), verificado con sondas): ese primer page_view NO se
 * duplica manualmente. Desde la segunda ruta (navegación SPA, atrás/adelante) se envía un page_view manual.
 */
let firstPage = true;
let lastPath: string | null = null;

export const isProdHost = () =>
  typeof location !== 'undefined' && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);

export const privacyOptOut = () => {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string };
  return nav.globalPrivacyControl === true || nav.doNotTrack === '1' || nav.msDoNotTrack === '1';
};

export const regionFromPath = (pathname: string): RegionKey | null => {
  const seg = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (seg === '') return 'hub';
  return (REGIONS as string[]).includes(seg) ? (seg as RegionKey) : null;
};

/** Inicializa GA4 una sola vez. Seguro de llamar repetidamente (StrictMode, remounts). */
export function initAnalytics() {
  if (started) return;
  started = true;
  try {
    if (!MEASUREMENT_ID || !import.meta.env.PROD || !isProdHost() || privacyOptOut()) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // gtag.js exige empujar el objeto `arguments`, no un array.
      // eslint-disable-next-line prefer-rest-params
      (window.dataLayer as unknown[]).push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', MEASUREMENT_ID, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(MEASUREMENT_ID)}`;
    document.head.appendChild(s);
    ready = true;
  } catch {
    ready = false;
  }
}

export function setLanguage(language: string) {
  ctx.language = language;
}

/** Cambia de página: reinicia la «visita» (umbrales, secciones, finalización) y envía page_view. */
export function trackPageView(region: RegionKey | null, pathname: string) {
  if (region !== ctx.region) seen.clear();
  ctx.region = region;
  const previous = lastPath;
  // Mismo path (rerender, cambio de idioma, StrictMode) → nunca otro page_view.
  if (pathname === previous) return;
  lastPath = pathname;
  if (firstPage) {
    firstPage = false;
    return;
  }
  if (!ready || !region) return;
  try {
    // Sin query ni hash: nunca se envían parámetros de URL.
    const page_location = location.origin + pathname;
    window.gtag?.('set', { page_location });
    window.gtag?.('event', 'page_view', {
      page_location,
      page_path: pathname,
      page_referrer: previous ? location.origin + previous : undefined,
      page_title: document.title,
      region,
      language: ctx.language,
    });
  } catch {
    /* la analítica nunca interrumpe la app */
  }
}

/** Envía un evento con region y language de la visita actual. `once` evita repetirlo en la misma visita. */
export function track(name: EventName, params: EventParams = {}, once?: string) {
  try {
    if (once) {
      const key = `${ctx.region}:${name}:${once}`;
      if (seen.has(key)) return;
      seen.add(key);
    }
    if (!ready || !ctx.region) return;
    window.gtag?.('event', name, { region: ctx.region, language: ctx.language, ...params });
  } catch {
    /* la analítica nunca interrumpe la app */
  }
}
