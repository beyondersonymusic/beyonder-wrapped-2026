import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { prefersReducedMotion } from '../../hooks/useWrappedMotion';
import { useI18n } from '../../i18n/useI18n';

interface InfiniteCarouselProps {
  label: string;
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

interface State {
  offset: number;
  period: number;
  speed: number;
  playing: boolean;
  visible: boolean;
  hover: boolean;
  focus: boolean;
  drag: { x: number; y: number; off: number; moved: boolean; id: number } | null;
  fits: boolean;
  holdUntil: number;
  anim: Anim | null;
  suppress: boolean;
}

const GAP = 16;
/** Con menos tarjetas que estas, y si caben en pantalla, la fila es estática (sin bucle). */
const MIN_LOOP = 3;

/**
 * Carrusel infinito compartido (Latin Grammy y Our Greatest Hits).
 * - Desplazamiento automático con rAF (solo mientras está visible) y bucle sin saltos: el contenido se
 *   duplica en grupos idénticos `inert` y el desplazamiento se envuelve con el periodo exacto del grupo.
 * - Controles anterior / siguiente / pausa-reanudar, flechas del teclado, arrastre con ratón y swipe táctil.
 * - Se pausa durante hover, foco, arrastre y 2,2 s tras tocar o usar un control.
 * - Con 1–2 tarjetas que caben en el ancho visible no hay bucle ni duplicados: fila estática centrada.
 * - Gestos: el scroll vertical del navegador (touch-action: pan-y) tiene prioridad; el arrastre solo se
 *   activa cuando el gesto es claramente horizontal (bloqueo de dirección) y congela cualquier animación.
 * - prefers-reduced-motion: arranca en pausa y los saltos manuales son instantáneos.
 */
export function InfiniteCarousel({ label, speed = 36, children }: InfiniteCarouselProps) {
  const { t } = useI18n();
  const vpRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const g0Ref = useRef<HTMLDivElement>(null);
  const goRef = useRef<((dir: number) => void) | null>(null);
  const [copies, setCopies] = useState(1);
  const [fits, setFits] = useState(false);
  const [paused, setPaused] = useState(() => prefersReducedMotion());
  const s = useRef<State>({
    offset: 0,
    period: 0,
    speed,
    playing: !paused,
    visible: false,
    hover: false,
    focus: false,
    drag: null,
    fits: false,
    holdUntil: 0,
    anim: null,
    suppress: false,
  });

  useEffect(() => {
    s.current.playing = !paused;
    s.current.speed = speed;
  }, [paused, speed]);

  useEffect(() => {
    const vp = vpRef.current;
    const track = trackRef.current;
    const g0 = g0Ref.current;
    if (!vp || !track || !g0) return;
    const st = s.current;
    const wrap = (x: number) => (st.period > 0 ? ((x % st.period) + st.period) % st.period : 0);
    const apply = () => {
      track.style.transform = `translate3d(${-st.offset}px,0,0)`;
    };
    const measure = () => {
      const g1 = track.children[1] as HTMLElement | undefined;
      // Con 1–2 tarjetas que caben sin desplazar no hay bucle ni duplicados (fila estática centrada).
      const canFit = g0.children.length < MIN_LOOP && g0.scrollWidth <= vp.clientWidth - 8;
      st.fits = canFit;
      setFits((f) => (f === canFit ? f : canFit));
      if (canFit) {
        st.period = 0;
        st.offset = 0;
        st.anim = null;
        apply();
        return;
      }
      // Periodo fraccionario (getBoundingClientRect): offsetLeft redondea y en iOS acumulaba desfase.
      const period = g1
        ? g1.getBoundingClientRect().left - g0.getBoundingClientRect().left
        : g0.getBoundingClientRect().width + GAP;
      if (!Number.isFinite(period) || period < 40) {
        // Fallback: sin medidas fiables no hay bucle; carrusel convencional con scroll nativo.
        st.fits = true;
        st.period = 0;
        st.offset = 0;
        st.anim = null;
        apply();
        setFits(true);
        vp.style.overflowX = 'auto';
        return;
      }
      vp.style.overflowX = '';
      st.period = period;
      // +1 copia de margen: con offset < periodo siempre hay contenido hasta el borde derecho.
      const need = Math.max(2, Math.ceil(vp.clientWidth / period) + 1);
      setCopies((c) => (c === need ? c : need));
      st.offset = wrap(st.offset);
      apply();
    };

    let raf = 0;
    let last = 0;
    const frame = (ts: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(64, ts - (last || ts));
      last = ts;
      if (st.anim) {
        const k = Math.min(1, (ts - st.anim.start) / st.anim.dur);
        const e = 1 - Math.pow(1 - k, 3);
        st.offset = wrap(st.anim.from + (st.anim.to - st.anim.from) * e);
        if (k >= 1) st.anim = null;
      } else if (
        !st.fits &&
        st.playing &&
        !st.hover &&
        !st.focus &&
        !st.drag &&
        performance.now() >= st.holdUntil
      ) {
        st.offset = wrap(st.offset + (st.speed * dt) / 1000);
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
      if (st.fits) return;
      const first = g0.firstElementChild as HTMLElement | null;
      const step = (first ? first.getBoundingClientRect().width : 300) + GAP;
      const now = performance.now();
      st.holdUntil = now + 2200;
      if (prefersReducedMotion()) {
        st.offset = wrap(st.offset + dir * step);
        apply();
      } else {
        st.anim = { from: st.offset, to: st.offset + dir * step, start: now, dur: 380 };
      }
    };

    /* --- arrastre (ratón) y swipe (táctil) con eventos de puntero --- */
    const onDown = (e: PointerEvent) => {
      if (st.fits || (e.pointerType === 'mouse' && e.button !== 0)) return;
      // Congela cualquier animación de botón: el arrastre parte de la posición real (sin saltos).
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
      st.offset = wrap(d.off - dx);
      apply();
    };
    const onUp = (e?: PointerEvent) => {
      const d = st.drag;
      if (!d || (e && e.pointerId !== d.id)) return;
      st.drag = null;
      st.holdUntil = performance.now() + 2200;
      if (d.moved) {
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
      const el = e.target as HTMLElement;
      vp.scrollLeft = 0;
      const r = el.getBoundingClientRect();
      const v = vp.getBoundingClientRect();
      let dx = 0;
      if (r.left < v.left) dx = r.left - v.left - GAP;
      else if (r.right > v.right) dx = r.right - v.right + GAP;
      if (dx) {
        st.anim = null;
        st.offset = wrap(st.offset + dx);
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
    ro.observe(g0);
    measure();
    // Recalcula al cargar imágenes/fuentes y al cambiar el viewport (orientación, barra de Safari).
    const remeasure = () => requestAnimationFrame(measure);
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
  }, []);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goRef.current?.(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goRef.current?.(-1);
    }
  };

  return (
    <div
      className="icr"
      role="region"
      aria-roledescription={t('carousel.role')}
      aria-label={label}
      data-paused={paused ? 'true' : 'false'}
      data-static={fits ? 'true' : 'false'}
      onKeyDown={onKey}
    >
      <div className="icr-vp" ref={vpRef}>
        <div className="icr-track" ref={trackRef}>
          <div className="icr-grp" ref={g0Ref}>
            {children}
          </div>
          {Array.from({ length: fits ? 0 : copies }, (_, i) => (
            <div className="icr-grp" key={i} inert aria-hidden="true">
              {children}
            </div>
          ))}
        </div>
      </div>
      <div className="icr-ctl" hidden={fits}>
        <button type="button" onClick={() => goRef.current?.(-1)} aria-label={t('carousel.prev')}>
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="main"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? t('carousel.play') : t('carousel.pause')}
        >
          {paused ? (
            <Play size={20} fill="currentColor" aria-hidden="true" />
          ) : (
            <Pause size={20} fill="currentColor" aria-hidden="true" />
          )}
        </button>
        <button type="button" onClick={() => goRef.current?.(1)} aria-label={t('carousel.next')}>
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
