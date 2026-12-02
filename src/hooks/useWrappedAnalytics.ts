import { useEffect, type RefObject } from 'react';
import { track } from '../lib/analytics';

const THRESHOLDS = [25, 50, 75, 100];

/** Profundidad de scroll sobre el contenedor real (la ventana): cada umbral se registra una vez por visita. */
export function useScrollDepth() {
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      if (max <= 0) return;
      const pct = (Math.max(window.scrollY, h.scrollTop) / max) * 100;
      for (const t of THRESHOLDS)
        if (pct >= t - 0.5) track('scroll_depth', { scroll_percent: t }, String(t));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
}

/**
 * Analítica del Wrapped: section_view (una vez por sección y visita), wrapped_complete (al ver la última
 * sección) y campaign_click (clic en enlaces externos de tarjetas de campaña, por delegación).
 * `keys` son los identificadores estables de las diapositivas, en el orden del DOM.
 */
export function useWrappedAnalytics(rootRef: RefObject<HTMLElement | null>, keys: string[]) {
  useScrollDepth();
  const signature = keys.join('|');
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const list = signature.split('|');
    const sections = Array.from(root.querySelectorAll<HTMLElement>('main#m > section'));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const key = list[sections.indexOf(e.target as HTMLElement)];
          if (!key) continue;
          track('section_view', { section_name: key }, key);
          if (key === list[list.length - 1]) track('wrapped_complete', {}, 'complete');
        }
      },
      { threshold: 0.5 },
    );
    sections.forEach((s) => io.observe(s));

    const onClick = (ev: MouseEvent) => {
      const a = (ev.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="http"]');
      if (!a || a.classList.contains('gc-sp')) return;
      const card = a.closest<HTMLElement>('.hc, .bb-card, .glc');
      if (!card) return;
      const text = (sel: string) => card.querySelector(sel)?.textContent?.trim().slice(0, 100);
      track('campaign_click', {
        campaign_title: text('h3') || text('.glc-ar'),
        artist_name: text('.hc-ar, .bb-ar, .glc-ar'),
      });
    };
    root.addEventListener('click', onClick);
    return () => {
      io.disconnect();
      root.removeEventListener('click', onClick);
    };
  }, [rootRef, signature]);
}
