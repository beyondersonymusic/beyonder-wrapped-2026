import { useEffect, useRef } from 'react';
import type { RegionConfig } from '../../../types/region';
import type { SlideBg } from '../../../utils/wrapped';
import { SHARED_ASSETS } from '../../../data/assets';
import { prefersReducedMotion } from '../../../hooks/useWrappedMotion';
import { Check, StarShape } from '../../ui/Shapes';
import { useI18n } from '../../../i18n/useI18n';
import { Slide } from '../Slide';

/** Tornamesa de la portada: el brazo baja con el scroll y el disco gira según la velocidad. */
function Turntable() {
  const ttRef = useRef<HTMLDivElement>(null);
  const discRef = useRef<HTMLDivElement>(null);
  const armRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const tt = ttRef.current;
    const d = discRef.current;
    const ag = armRef.current;
    if (!tt || !d || !ag) return;
    const rm = prefersReducedMotion();
    let a = 0;
    let v = 0;
    let ar = 0;
    let ly = window.scrollY;
    let sd = 0;
    let raf = 0;
    const R0 = -26;
    const R1 = 9;
    const RANGE = 130;
    const arm = () => (ag.style.transform = `rotate(${R0 + (R1 - R0) * ar}deg)`);
    arm();
    const onScroll = () => {
      const y = window.scrollY;
      sd += y - ly;
      ly = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    const f = () => {
      const p = Math.max(0, Math.min(1, ly / RANGE));
      ar += (p - ar) * 0.2;
      if (Math.abs(p - ar) < 0.002) ar = p;
      arm();
      const down = ar >= 0.98;
      tt.classList.toggle('play', down);
      if (!rm) {
        const tg = down ? Math.max(-16, Math.min(16, sd * 0.55)) : 0;
        v += (tg - v) * 0.35;
        if (Math.abs(v) < 0.06 && tg === 0) v = 0;
        a = (a + v) % 360;
        d.style.transform = `rotate(${a}deg)`;
      }
      sd = 0;
      raf = running ? requestAnimationFrame(f) : 0;
    };
    // Optimización: el bucle solo corre mientras la tornamesa es visible.
    let running = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) {
        running = true;
        ly = window.scrollY;
        raf = requestAnimationFrame(f);
      } else if (!e.isIntersecting) {
        running = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(tt);
    return () => {
      running = false;
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div className="tt r" ref={ttRef}>
      <div className="plinth">
        <div className="vinyl" ref={discRef}>
          <div className="lab">
            <img src={SHARED_ASSETS.beyonderMark} alt="b." />
          </div>
        </div>
        <svg className="arm" viewBox="0 0 100 160" aria-hidden="true">
          <g className="armg" ref={armRef}>
            <circle cx="78" cy="22" r="15" fill="#3a3a5c" stroke="#9a9ab8" strokeWidth="2" />
            <circle cx="78" cy="22" r="5" fill="#cfcfe6" />
            <path
              d="M78 22 L78 112 L56 138"
              stroke="#d8d8ec"
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x="46"
              y="134"
              width="20"
              height="11"
              rx="3"
              fill="#15152b"
              transform="rotate(-38 56 139)"
            />
          </g>
        </svg>
        <i className="led" />
        <i className="knob" />
      </div>
    </div>
  );
}

export function CoverSlide({ region, bg }: { region: RegionConfig; bg: SlideBg }) {
  const { t } = useI18n();
  return (
    <Slide
      bg={bg}
      className="cv"
      label={t('sec.cover')}
      decor={
        <>
          <Check style={{ right: -70, bottom: -50, width: 170, height: 170 }} />
          <StarShape
            className="bg-green"
            style={{ width: 110, height: 110, left: -34, bottom: 90, background: '#AAE800' }}
          />
        </>
      }
    >
      <div className="hd">
        <div className="r">
          <img
            className={region.logo.wide ? 'slg w5' : 'slg'}
            src={region.logo.src}
            alt={region.logo.alt}
          />
          {region.logo.showRegionName && <div className="rgc">{t(`region.${region.id}.name`)}</div>}
          <div className="kick" style={{ marginTop: 40, fontWeight: 400, opacity: 0.7 }}>
            {t('cover.tag')}
          </div>
          <h1 style={{ marginTop: 4 }}>Wrapped</h1>
          <h1 className="yr">2026</h1>
        </div>
      </div>
      <Turntable />
    </Slide>
  );
}
