/**
 * Analítica de la presentación independiente «Gracias 2026 | Beyonder» (/gracias-2026-beyonder).
 *
 * Reutiliza las reglas de src/lib/analytics.ts (solo producción, GPC/DNT, sin Google Signals ni personalización
 * publicitaria, nunca lanza) pero sin región ni React Router. Un único gtag.js por carga:
 *  - La etiqueta de Google envía sola el page_view inicial (ver el comentario de `firstPage` en lib/analytics.ts):
 *    aquí NO se envía ninguno manual, así que hay exactamente uno por carga real.
 *  - Los eventos se disparan desde el estado real del motor (GraciasTracker en gracias-scene.jsx → `tick`); los
 *    controles manuales de la barra (pausa/reanuda/reinicio) llaman a `manual`. Nunca por frame.
 *  - «Visto» se mide con tiempo realmente reproducido (pestaña visible, motor reproduciendo, avance continuo):
 *    el autoplay, los bucles, el scrub y las escenas que pasan con la pestaña oculta no cuentan.
 *  - Parámetros solo genéricos (id de presentación, nombre/índice de escena, umbral, tipo de interacción):
 *    nunca nombres de destinatarios, textos ni cifras.
 */
import { MEASUREMENT_ID, isProdHost, privacyOptOut } from '../lib/analytics';

const PRESENTATION_ID = 'gracias_2026_beyonder';
/** Identificadores estables (no dependen de los textos). Mismo orden que window.OM_SCENES. */
const SLIDE_NAMES = [
  'intro',
  'campaigns',
  'open_rate',
  'ctr',
  'september',
  'december',
  'team',
  'closing',
];
/** Segundos de reproducción real necesarios para dar una escena por vista. */
const SLIDE_MIN_WATCH = 1;
/** Fracción de la escena final que debe verse para dar la presentación por completada (y el 100 %). */
const FINAL_SCENE_RATIO = 0.9;
/** Un avance mayor a esto entre dos ticks es un salto (scrub, bucle, pestaña en segundo plano), no reproducción. */
const MAX_STEP = 0.5;
const THRESHOLDS = [25, 50, 75, 100];

type Gtag = (...args: unknown[]) => void;
type GtagWindow = Window & { dataLayer?: unknown[]; gtag?: Gtag };

let ready = false;
let started = false;
const sent = new Set<string>();

function send(name: string, params: Record<string, string | number>, once?: string) {
  try {
    if (once) {
      if (sent.has(once)) return;
      sent.add(once);
    }
    if (!ready) return;
    (window as GtagWindow).gtag?.('event', name, { presentation_id: PRESENTATION_ID, ...params });
  } catch {
    /* la analítica nunca interrumpe la presentación */
  }
}

function init() {
  try {
    if (!MEASUREMENT_ID || !import.meta.env.PROD || !isProdHost() || privacyOptOut()) return;
    const w = window as GtagWindow;
    w.dataLayer = w.dataLayer || [];
    w.gtag = function gtag() {
      // gtag.js exige empujar el objeto `arguments`, no un array.
      // eslint-disable-next-line prefer-rest-params
      (w.dataLayer as unknown[]).push(arguments);
    };
    w.gtag('js', new Date());
    w.gtag('config', MEASUREMENT_ID, {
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

/** Escenas (nombre, duración) leídas de la definición original de la presentación. */
function readScenes(): { dur: number }[] {
  try {
    const raw = (window as unknown as { OM_SCENES?: string }).OM_SCENES;
    const list = JSON.parse(raw ?? '[]') as { dur?: number }[];
    return list.map((s) => ({ dur: +(s.dur ?? 0) || 0 }));
  } catch {
    return [];
  }
}

export function startGraciasTracking() {
  if (started) return;
  started = true;
  init();

  const scenes = readScenes();
  const starts: number[] = [];
  let total = 0;
  for (const s of scenes) {
    starts.push(total);
    total += s.dur;
  }
  const sceneAt = (t: number) => {
    for (let i = scenes.length - 1; i >= 0; i--) if (t >= starts[i]) return i;
    return 0;
  };

  const sceneWatched: number[] = scenes.map(() => 0);
  let watched = 0;
  let last: number | null = null;
  const visible = () => document.visibilityState === 'visible';
  document.addEventListener('visibilitychange', () => {
    last = null;
  });

  const tracker = {
    /** Estado del motor: `time` (s, línea de tiempo real) y `playing`. Seguro de llamar por frame. */
    tick(time: number, playing: boolean) {
      if (!scenes.length || !playing || !visible()) {
        last = null;
        return;
      }
      const prev = last;
      last = time;
      if (prev === null) return;
      const d = time - prev;
      if (!(d > 0 && d < MAX_STEP)) return; // salto, bucle o scrub: no es reproducción continua
      const i = sceneAt(prev);
      watched += d;
      sceneWatched[i] += d;

      send('presentation_start', {}, 'start');
      if (sceneWatched[i] >= SLIDE_MIN_WATCH) {
        send(
          'presentation_slide_view',
          { slide_name: SLIDE_NAMES[i] ?? `scene_${i + 1}`, slide_index: i + 1 },
          `slide:${i}`,
        );
      }
      const last_i = scenes.length - 1;
      const finalDone = sceneWatched[last_i] >= scenes[last_i].dur * FINAL_SCENE_RATIO;
      const pct = (watched / total) * 100;
      for (const th of THRESHOLDS) {
        if (th === 100 ? finalDone : pct >= th) {
          send('presentation_progress', { presentation_progress: th }, `progress:${th}`);
        }
      }
      if (finalDone) {
        send(
          'presentation_complete',
          { slide_name: SLIDE_NAMES[last_i], slide_index: last_i + 1 },
          'complete',
        );
      }
    },
    /** Interacción manual con la barra de reproducción (nunca el autoplay ni el bucle). */
    manual(kind: 'pause' | 'resume' | 'replay', via: string) {
      send(`presentation_${kind}`, { interaction_type: via });
    },
  };
  (window as unknown as { __graciasTrack: typeof tracker }).__graciasTrack = tracker;
}
