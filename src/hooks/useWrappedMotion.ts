import { useLayoutEffect, type RefObject } from 'react';
import { fmt } from '../utils/wrapped';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Capa de movimiento de los Wrapped, portada del <script> original.
 *
 * Trabaja sobre el DOM ya renderizado por React (clases .s, .r, .tl, .bars, .bigav, [data-c]) para
 * conservar exactamente los tiempos y umbrales originales. Las diapositivas no se re-renderizan
 * después del montaje, así que las clases añadidas aquí (`in`) no entran en conflicto con React.
 *
 * - .s: reveal bidireccional (entra/sale) + conteos [data-c] que se reinician al salir.
 * - .r y .tl: reveal de una sola vez.
 * - .bars y .tl: crecimiento ligado al scroll (--g / --q).
 * - .bigav: giro y desplazamiento ligado al scroll (--sr / --sx).
 * - #bar: barra de progreso de lectura.
 */
export function useWrappedMotion(rootRef: RefObject<HTMLElement | null>, enabled: boolean) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!enabled || !root) return;
    const rm = prefersReducedMotion();
    let alive = true;
    const cleanups: (() => void)[] = [];
    const listen = (
      target: EventTarget,
      type: string,
      fn: EventListener,
      opts?: AddEventListenerOptions,
    ) => {
      target.addEventListener(type, fn, opts);
      cleanups.push(() => target.removeEventListener(type, fn, opts));
    };

    /* --- conteos --- */
    const counters = Array.from(root.querySelectorAll<HTMLElement>('[data-c]'));
    counters.forEach((el) => (el.textContent = rm ? fmt(+el.dataset.c!) : '0'));
    const countUp = (el: HTMLElement, on: boolean) => {
      const t = +el.dataset.c!;
      if (!on || rm) {
        el.textContent = fmt(on || rm ? t : 0);
        return;
      }
      const s = performance.now() + (+(el.dataset.dl || 0) || 0);
      const f = (n: number) => {
        if (!alive) return;
        const k = Math.max(0, Math.min(1, (n - s) / 1100));
        el.textContent = fmt(Math.round(t * (1 - Math.pow(1 - k, 3))));
        if (k < 1 && el.dataset.on === '1') requestAnimationFrame(f);
      };
      f(s);
    };

    /* --- reveal bidireccional de secciones --- */
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          e.target.classList.toggle('in', e.isIntersecting);
          e.target.querySelectorAll<HTMLElement>('[data-c]').forEach((c) => {
            c.dataset.on = e.isIntersecting ? '1' : '0';
            countUp(c, e.isIntersecting);
          });
        }),
      { threshold: 0, rootMargin: '0px 0px -12% 0px' },
    );
    root.querySelectorAll('.s').forEach((s) => io.observe(s));

    /* --- reveal de una sola vez --- */
    const io2 = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io2.unobserve(e.target);
          }
        }),
      { threshold: [0, 0.25], rootMargin: '0px 0px -6% 0px' },
    );
    root.querySelectorAll('.tl,.r').forEach((o) => io2.observe(o));

    /* --- barras ligadas al scroll --- */
    // done: la barra ya llegó a su valor final y no vuelve a vaciarse; seen: primer instante en pantalla.
    const SP: { el: HTMLElement; k: HTMLElement[]; v: string; done?: boolean; seen?: number }[] =
      [];
    root
      .querySelectorAll<HTMLElement>('.bars')
      .forEach((el) => SP.push({ el, k: Array.from(el.children) as HTMLElement[], v: '--g' }));
    root
      .querySelectorAll<HTMLElement>('.tl')
      .forEach((el) =>
        SP.push({ el, k: Array.from(el.querySelectorAll<HTMLElement>('i')), v: '--q' }),
      );
    const runBars = () => {
      const vh = window.innerHeight || 800;
      SP.forEach((o) => {
        const r = o.el.getBoundingClientRect();
        let p = rm || o.done ? 1 : Math.max(0, Math.min(1, (vh * 0.88 - r.top) / (vh * 0.5)));
        // Fallback (Safari/iOS: eventos de scroll perdidos en inercia): si el grupo lleva ~1,2 s
        // visible o ya quedó por encima del viewport, se muestra completo.
        if (!o.done) {
          const visible = r.top < vh && r.bottom > 0;
          if (visible) o.seen ??= performance.now();
          if (p >= 1 || r.bottom <= 0 || (o.seen && performance.now() - o.seen > 1200)) {
            o.done = true;
            p = 1;
          }
        }
        const n = o.k.length;
        o.k.forEach((k, i) => {
          const q =
            rm || o.done ? 1 : Math.max(0, Math.min(1, p * (1 + (n - 1) * 0.14) - i * 0.14));
          k.style.setProperty(o.v, q.toFixed(3));
        });
      });
    };

    /* --- avatares de estrellas --- */
    const avatars = rm ? [] : Array.from(root.querySelectorAll<HTMLElement>('.bigav'));
    const runAvatars = () => {
      const vh = window.innerHeight;
      avatars.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        let p = (r.top + r.height / 2 - vh * 0.5) / (vh * 0.45);
        p = Math.max(-1, Math.min(1, p));
        const e = p > 0 ? Math.pow(p, 1.4) : p * 0.5;
        const sg = i % 2 ? -1 : 1;
        el.style.setProperty('--sr', (e * 210).toFixed(1) + 'deg');
        el.style.setProperty('--sx', (sg * e * 70).toFixed(1) + 'px');
      });
    };

    /* --- barra de progreso --- */
    const bar = root.querySelector<HTMLElement>('#bar');
    const runBar = () => {
      if (!bar) return;
      const h = document.documentElement;
      bar.style.transform = 'scaleX(' + h.scrollTop / (h.scrollHeight - h.clientHeight || 1) + ')';
    };

    let raf = 0;
    const schedule = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        runBars();
        runAvatars();
        runBar();
      });
    };
    listen(window, 'scroll', schedule, { passive: true, capture: true });
    listen(window, 'resize', schedule);
    runBars();
    runAvatars();
    runBar();
    const t1 = window.setTimeout(runBars, 300);
    const t2 = window.setTimeout(runBars, 1200);
    // Revisión periódica de respaldo (también cubre inercia de iOS y scrollend perdido).
    const poll = window.setInterval(runBars, 400);
    listen(window, 'touchend', () => window.setTimeout(runBars, 150), { passive: true });
    listen(window, 'scrollend', schedule);
    const t3 = window.setTimeout(runAvatars, 400);

    return () => {
      alive = false;
      io.disconnect();
      io2.disconnect();
      cancelAnimationFrame(raf);
      [t1, t2, t3].forEach(clearTimeout);
      clearInterval(poll);
      cleanups.forEach((c) => c());
    };
  }, [rootRef, enabled]);
}
