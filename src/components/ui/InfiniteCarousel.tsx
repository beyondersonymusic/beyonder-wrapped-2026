import {
  Children,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { prefersReducedMotion } from '../../hooks/useWrappedMotion';
import { useI18n } from '../../i18n/useI18n';
import { track as trackEvent } from '../../lib/analytics';

interface InfiniteCarouselProps {
  label: string;
  /** Identificador estable para analítica (carousel_name). */
  name?: string;
  /** Velocidad del desplazamiento automático (px/s). */
  speed?: number;
  children: ReactNode;
}

interface Anim {
  from: number;
  to: number;
  start: number;
  dur: number;
}

type Mode = 'loop' | 'static' | 'native';

interface State {
  /** Posición en una línea infinita (sin módulo): el bucle se logra eligiendo qué tarjetas se pintan. */
  offset: number;
  /** Posición inicial acumulada de cada tarjeta dentro de un ciclo (cum[n] = periodo), con gap incluido. */
  cum: number[];
  n: number;
  /** Primera tarjeta (índice absoluto) que refleja el DOM ya confirmado por React. */
  rendered: number;
  speed: number;
  playing: boolean;
  visible: boolean;
  hover: boolean;
  focus: boolean;
  drag: { x: number; y: number; off: number; moved: boolean; id: number } | null;
  holdUntil: number;
  anim: Anim | null;
  suppress: boolean;
  mode: Mode;
}

const GAP = 16;
/** Con menos tarjetas que estas, y si caben en pantalla, la fila es estática (sin bucle). */
const MIN_LOOP = 3;
/** Tarjetas extra pintadas fuera del viewport (holgura entre el scroll y el commit de React). */
const SLACK = 3;

/** Posición (px en la línea infinita) del inicio de la tarjeta absoluta `abs`. */
function posOf(st: State, abs: number) {
  const n = st.n;
  const lap = Math.floor(abs / n);
  return lap * st.cum[n] + st.cum[((abs % n) + n) % n];
}

/** Índice absoluto de la tarjeta que contiene la posición `offset`. */
function indexAt(st: State, offset: number) {
  const n = st.n;
  const period = st.cum[n];
  const lap = Math.floor(offset / period);
  const r = offset - lap * period;
  let i = 0;
  while (i < n - 1 && st.cum[i + 1] <= r) i++;
  return lap * n + i;
}

/**
 * Carrusel infinito compartido (Latin Grammy, Our Greatest Hits, Beyond Borders, Lanzamientos globales
 * y campañas de LREG).
 *
 * Anchos distintos por tarjeta: las posiciones se acumulan (st.cum) en lugar de un paso uniforme.
 *
 * Arquitectura (estable en Safari/iOS): NO se duplican grupos enteros dentro de un track ancho (decenas de
 * miles de px con `transform` podían dejar zonas sin pintar y huecos en iPhone). El track solo contiene las
 * tarjetas que caben en el viewport más una holgura; el desplazamiento es una posición infinita y, cuando
 * una tarjeta sale por la izquierda, la siguiente del ciclo entra por la derecha (índice módulo n). Nunca
 * existe un extremo: no hay a dónde avanzar sin tarjetas.
 * - Un grupo oculto (`.icr-meas`, inerte, `visibility:hidden`) contiene todas las tarjetas: se usa para medir
 *   el paso real (fraccionario) y la altura máxima, y como lista completa para lectores y pruebas.
 * - Cada instancia mide y gestiona su propio desplazamiento; se remide al cargar imágenes/fuentes y al
 *   cambiar el viewport (rotación, barra de Safari, visualViewport).
 * - Controles anterior / siguiente / pausa-reanudar, flechas del teclado, arrastre con ratón y swipe táctil
 *   con bloqueo de dirección (el scroll vertical del navegador tiene prioridad). Autoplay en pausa durante
 *   hover, foco, arrastre y 2,2 s tras interactuar. prefers-reduced-motion: arranca en pausa.
 * - Con 1–2 tarjetas que caben: fila estática centrada. Si las tarjetas no son uniformes o la medida no es
 *   fiable: fallback convencional (scroll horizontal nativo, sin bucle), nunca con huecos.
 */
export function InfiniteCarousel({ label, name, speed = 36, children }: InfiniteCarouselProps) {
  const { t } = useI18n();
  const items = Children.toArray(children);
  const n = items.length;
  const vpRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const measRef = useRef<HTMLDivElement>(null);
  const goRef = useRef<((dir: number) => void) | null>(null);
  const nameRef = useRef(name);
  /** Solo interacciones manuales (nunca el autoplay). */
  useEffect(() => {
    nameRef.current = name;
  }, [name]);
  const interact = useCallback((interaction_type: string) => {
    trackEvent('carousel_interaction', { carousel_name: nameRef.current, interaction_type });
  }, []);
  const [mode, setMode] = useState<Mode>('loop');
  const [win, setWin] = useState({ s: 0, count: Math.min(n, 6) + SLACK });
  const [paused, setPaused] = useState(() => prefersReducedMotion());
  const s = useRef<State>({
    offset: 0,
    cum: [],
    n,
    rendered: 0,
    speed,
    playing: !paused,
    visible: false,
    hover: false,
    focus: false,
    drag: null,
    holdUntil: 0,
    anim: null,
    suppress: false,
    mode: 'loop',
  });

  useEffect(() => {
    s.current.playing = !paused;
    s.current.speed = speed;
    s.current.n = n;
  }, [paused, speed, n]);

  const applyTransform = useCallback(() => {
    const st = s.current;
    const track = trackRef.current;
    if (!track || st.mode !== 'loop' || st.cum.length < 2) return;
    track.style.transform = `translate3d(${-(st.offset - posOf(st, st.rendered))}px,0,0)`;
  }, []);

  // Tras cada commit del DOM, el transform se calcula respecto de la primera tarjeta realmente pintada.
  useLayoutEffect(() => {
    s.current.rendered = win.s;
    applyTransform();
  }, [win.s, win.count, applyTransform]);

  useEffect(() => {
    const vp = vpRef.current;
    const track = trackRef.current;
    const meas = measRef.current;
    if (!vp || !track || !meas) return;
    const st = s.current;

    const updateWindow = () => {
      if (st.mode !== 'loop' || st.cum.length < 2) return;
      const first = indexAt(st, st.offset);
      if (first === st.rendered) return;
      // Commit síncrono: el DOM y el transform cambian en el mismo fotograma (sin huecos transitorios,
      // ni siquiera con saltos grandes de arrastre o de botones).
      flushSync(() => setWin((w) => (w.s === first ? w : { ...w, s: first })));
    };
    const apply = () => {
      updateWindow();
      applyTransform();
    };

    const setModeBoth = (m: Mode) => {
      st.mode = m;
      setMode((x) => (x === m ? x : m));
      vp.style.overflowX = m === 'native' ? 'auto' : '';
      if (m !== 'loop') {
        track.style.transform = '';
        st.anim = null;
      }
    };

    const measure = () => {
      const cards = Array.from(meas.children) as HTMLElement[];
      if (!cards.length) return;
      const rects = cards.map((c) => c.getBoundingClientRect());
      const widths = rects.map((r) => r.width);
      const minW = Math.min(...widths);
      const maxW = Math.max(...widths);
      const total = rects[rects.length - 1].right - rects[0].left;
      const vw = vp.clientWidth;
      const maxH = Math.max(...rects.map((r) => r.height));
      track.style.minHeight = `${Math.ceil(maxH)}px`;
      if (!Number.isFinite(total) || minW < 40 || vw < 40) {
        // Medida no fiable: carrusel convencional sin bucle ni huecos.
        setModeBoth('native');
        return;
      }
      if (cards.length < MIN_LOOP && total <= vw - 8) {
        setModeBoth('static');
        return;
      }
      // Posiciones fraccionarias exactas por tarjeta (anchos distintos permitidos), sin redondeos.
      const prevFirst = st.cum.length > 1 ? indexAt(st, st.offset) : 0;
      const prevFrac = st.cum.length > 1 ? st.offset - posOf(st, prevFirst) : 0;
      const cum = [0];
      widths.forEach((w) => cum.push(cum[cum.length - 1] + w + GAP));
      st.cum = cum;
      st.n = cards.length;
      st.offset = posOf(st, prevFirst) + prevFrac;
      setModeBoth('loop');
      // Tarjetas suficientes para cubrir viewport + holgura incluso con las más estrechas.
      const count = Math.ceil((vw + 2 * (maxW + GAP)) / (minW + GAP)) + 1;
      const first = indexAt(st, st.offset);
      setWin((w) => (w.s === first && w.count === count ? w : { s: first, count }));
    };

    let raf = 0;
    let last = 0;
    const frame = (ts: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(64, ts - (last || ts));
      last = ts;
      if (st.mode !== 'loop') return;
      if (st.anim) {
        const k = Math.min(1, (ts - st.anim.start) / st.anim.dur);
        const e = 1 - Math.pow(1 - k, 3);
        st.offset = st.anim.from + (st.anim.to - st.anim.from) * e;
        if (k >= 1) st.anim = null;
      } else if (
        st.playing &&
        !st.hover &&
        !st.focus &&
        !st.drag &&
        performance.now() >= st.holdUntil
      ) {
        st.offset += (st.speed * dt) / 1000;
      }
      apply();
    };
    const run = () => {
      if (!raf && st.visible) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    goRef.current = (dir: number) => {
      if (st.mode !== 'loop') return;
      const now = performance.now();
      st.holdUntil = now + 2200;
      // Destino: inicio de la tarjeta siguiente / anterior respecto de la primera visible.
      const a = indexAt(st, st.offset);
      const here = posOf(st, a);
      const to = dir > 0 ? posOf(st, a + 1) : st.offset - here > 2 ? here : posOf(st, a - 1);
      if (prefersReducedMotion()) {
        st.offset = to;
        apply();
      } else {
        st.anim = { from: st.offset, to, start: now, dur: 380 };
      }
    };

    /* --- arrastre (ratón) y swipe (táctil) con eventos de puntero --- */
    const onDown = (e: PointerEvent) => {
      if (st.mode !== 'loop' || (e.pointerType === 'mouse' && e.button !== 0)) return;
      // Congela cualquier animación: el arrastre parte de la posición real (sin saltos).
      st.anim = null;
      st.drag = { x: e.clientX, y: e.clientY, off: st.offset, moved: false, id: e.pointerId };
    };
    const onMove = (e: PointerEvent) => {
      const d = st.drag;
      if (!d || e.pointerId !== d.id) return;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      if (!d.moved) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
        // Bloqueo de dirección: un gesto vertical se deja al navegador (scroll natural de la página).
        if (Math.abs(dy) > Math.abs(dx)) {
          st.drag = null;
          return;
        }
        d.moved = true;
        try {
          vp.setPointerCapture(e.pointerId);
        } catch {
          /* puntero ya liberado */
        }
      }
      st.offset = d.off - dx;
      apply();
    };
    const onUp = (e?: PointerEvent) => {
      const d = st.drag;
      if (!d || (e && e.pointerId !== d.id)) return;
      st.drag = null;
      st.holdUntil = performance.now() + 2200;
      if (d.moved) {
        trackEvent('carousel_interaction', {
          carousel_name: nameRef.current,
          interaction_type: 'drag',
        });
        st.suppress = true;
        window.setTimeout(() => (st.suppress = false), 60);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (st.suppress) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') st.hover = true;
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') st.hover = false;
    };
    const onFocusIn = (e: FocusEvent) => {
      st.focus = true;
      if (st.mode !== 'loop') return;
      const el = e.target as HTMLElement;
      vp.scrollLeft = 0;
      const r = el.getBoundingClientRect();
      const v = vp.getBoundingClientRect();
      let dx = 0;
      if (r.left < v.left) dx = r.left - v.left - GAP;
      else if (r.right > v.right) dx = r.right - v.right + GAP;
      if (dx) {
        st.anim = null;
        st.offset += dx;
        apply();
      }
    };
    const onFocusOut = (e: FocusEvent) => {
      if (!vp.contains(e.relatedTarget as Node | null)) st.focus = false;
    };
    const noDrag = (e: Event) => e.preventDefault();
    const root = vp.parentElement as HTMLElement;

    vp.addEventListener('pointerdown', onDown);
    vp.addEventListener('pointermove', onMove);
    vp.addEventListener('pointerup', onUp);
    vp.addEventListener('pointercancel', onUp);
    vp.addEventListener('click', onClick, true);
    vp.addEventListener('dragstart', noDrag);
    vp.addEventListener('focusin', onFocusIn);
    vp.addEventListener('focusout', onFocusOut);
    root.addEventListener('pointerenter', onEnter);
    root.addEventListener('pointerleave', onLeave);

    const io = new IntersectionObserver(([e]) => {
      st.visible = e.isIntersecting;
      if (e.isIntersecting) run();
      else stop();
    });
    io.observe(vp);
    const ro = new ResizeObserver(measure);
    ro.observe(vp);
    ro.observe(meas);
    measure();
    // Recalcula al cargar imágenes/fuentes y al cambiar el viewport (orientación, barra de Safari).
    const remeasure = () => requestAnimationFrame(measure);
    meas.addEventListener('load', remeasure, true);
    track.addEventListener('load', remeasure, true);
    window.addEventListener('resize', remeasure);
    window.addEventListener('orientationchange', remeasure);
    window.visualViewport?.addEventListener('resize', remeasure);
    document.fonts?.ready.then(remeasure);
    const late = window.setTimeout(measure, 800);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      goRef.current = null;
      meas.removeEventListener('load', remeasure, true);
      track.removeEventListener('load', remeasure, true);
      window.removeEventListener('resize', remeasure);
      window.removeEventListener('orientationchange', remeasure);
      window.visualViewport?.removeEventListener('resize', remeasure);
      window.clearTimeout(late);
      vp.removeEventListener('pointerdown', onDown);
      vp.removeEventListener('pointermove', onMove);
      vp.removeEventListener('pointerup', onUp);
      vp.removeEventListener('pointercancel', onUp);
      vp.removeEventListener('click', onClick, true);
      vp.removeEventListener('dragstart', noDrag);
      vp.removeEventListener('focusin', onFocusIn);
      vp.removeEventListener('focusout', onFocusOut);
      root.removeEventListener('pointerenter', onEnter);
      root.removeEventListener('pointerleave', onLeave);
    };
  }, [applyTransform]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      interact('keyboard');
      goRef.current?.(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      interact('keyboard');
      goRef.current?.(-1);
    }
  };

  const loop = mode === 'loop' && n > 0;
  const visibleCards = loop
    ? Array.from({ length: win.count }, (_, k) => {
        const abs = win.s + k;
        return <CardSlot key={abs}>{items[((abs % n) + n) % n]}</CardSlot>;
      })
    : items;

  return (
    <div
      className="icr"
      role="region"
      aria-roledescription={t('carousel.role')}
      aria-label={label}
      data-paused={paused ? 'true' : 'false'}
      data-static={mode === 'loop' ? 'false' : 'true'}
      data-mode={mode}
      onKeyDown={onKey}
    >
      <div className="icr-vp" ref={vpRef}>
        {/* Lista completa e inerte: mide el paso/altura y es la fuente de verdad del contenido. */}
        <div className="icr-grp icr-meas" ref={measRef} inert aria-hidden="true">
          {items}
        </div>
        <div className="icr-track" ref={trackRef}>
          {visibleCards}
        </div>
      </div>
      <div className="icr-ctl" hidden={mode !== 'loop'}>
        <button
          type="button"
          onClick={() => {
            interact('prev');
            goRef.current?.(-1);
          }}
          aria-label={t('carousel.prev')}
        >
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="main"
          onClick={() => {
            interact(paused ? 'play' : 'pause');
            setPaused((p) => !p);
          }}
          aria-pressed={paused}
          aria-label={paused ? t('carousel.play') : t('carousel.pause')}
        >
          {paused ? (
            <Play size={20} fill="currentColor" aria-hidden="true" />
          ) : (
            <Pause size={20} fill="currentColor" aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          onClick={() => {
            interact('next');
            goRef.current?.(1);
          }}
          aria-label={t('carousel.next')}
        >
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/** Envoltorio transparente (display: contents): conserva la clave estable de cada posición de la ventana. */
function CardSlot({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
