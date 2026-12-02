import { useEffect, useRef } from 'react';
import type { CountEntry, RegionContent } from '../../../types/region';
import { fmt, type SlideBg } from '../../../utils/wrapped';
import { SHARED_ASSETS } from '../../../data/assets';
import { prefersReducedMotion } from '../../../hooks/useWrappedMotion';
import { TotalsList } from '../../charts/TotalsList';
import { Blob } from '../../ui/Shapes';
import { useI18n } from '../../../i18n/useI18n';
import { Slide } from '../Slide';

interface TotalsSlideProps {
  bg: SlideBg;
  kicker: string;
  title: string;
  /** Resumen de actividades entregadas. */
  lead: string;
  landings?: RegionContent['stats']['landings'];
  /** Tareas de Asana (conteo distinto al de actividades). */
  asanaTotal?: number;
  artists: CountEntry[];
  types: CountEntry[];
  platforms: CountEntry[];
}

export function TotalsSlide({
  bg,
  kicker,
  title,
  lead,
  landings,
  asanaTotal,
  artists,
  types,
  platforms,
}: TotalsSlideProps) {
  const { t } = useI18n();
  return (
    <Slide bg={bg} label={t('sec.totals')}>
      <div className="kick r">{kicker}</div>
      <h2 className="r">{title}</h2>
      <p className="r">{lead}</p>
      {landings && (
        <p className="r">
          {t('totals.visits', {
            v: fmt(landings.visits),
            r: fmt(landings.registrations),
            n: landings.count,
          })}
          {landings.reported && <span className="sm tt-note"> {t('totals.reported')}</span>}
        </p>
      )}
      <p className="sm r tt2">
        <b>{t('totals.artist')}</b>
      </p>
      <TotalsList items={artists.slice(0, 5)} />
      <p className="sm r tt2">
        <b>{t('totals.type')}</b>
      </p>
      <TotalsList items={types} />
      <p className="sm r tt2">
        <b>{t('totals.platform')}</b>
      </p>
      <TotalsList items={platforms.slice(0, 5)} variant="g" />
      {asanaTotal ? (
        <p className="sm r tt-note">{t('totals.asana', { n: fmt(asanaTotal) })}</p>
      ) : null}
    </Slide>
  );
}

type FiltrCart = NonNullable<RegionContent['filtrCart']>;

/** Exclusivo CAC: carrito de Somos FILTR que entra con el scroll y recibe tres vinilos. */
export function FiltrCartSlide({ bg, cart }: { bg: SlideBg; cart: FiltrCart }) {
  const { t } = useI18n();
  const wrapRef = useRef<HTMLDivElement>(null);
  const cartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const w = wrapRef.current;
    const g = cartRef.current;
    if (!w || !g) return;
    const rm = prefersReducedMotion();
    const cv = Array.from(g.querySelectorAll<HTMLElement>('.cvr'));
    const st = [0.34, 0.5, 0.66];
    const c = (v: number) => Math.max(0, Math.min(1, v));
    const upd = () => {
      const r = w.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = c(-r.top / Math.max(1, r.height - vh));
      let e = c(p / 0.82);
      e = 1 - Math.pow(1 - e, 2.2);
      if (rm) e = 1;
      g.style.transform = `translateX(${-(1 - e) * (window.innerWidth * 0.9 + 160)}px)`;
      cv.forEach((el, i) => {
        let k = rm ? 1 : c((p - st[i]) / 0.16);
        k = 1 - Math.pow(1 - k, 3);
        el.style.opacity = String(Math.min(1, k * 5));
        el.style.transform = `translateY(${-(1 - k) * 230}px) rotate(${(1 - k) * (i - 1) * 28}deg)`;
      });
    };
    window.addEventListener('scroll', upd, { passive: true, capture: true });
    window.addEventListener('resize', upd);
    upd();
    return () => {
      window.removeEventListener('scroll', upd, { capture: true });
      window.removeEventListener('resize', upd);
    };
  }, []);

  return (
    <Slide bg={bg} className="cs" label={t('sec.filtr')}>
      <div className="cartw" ref={wrapRef}>
        <div className="cartst">
          <h2 className="r">{t('filtr.title')}</h2>
          <div className="fwm r">{cart.logo && <img src={cart.logo} alt="Somos FILTR" />}</div>
          <div className="cartrow">
            <div className="cartg" ref={cartRef}>
              <svg className="cb" viewBox="0 0 240 170" aria-hidden="true">
                <path
                  d="M0 18H24L58 112"
                  fill="none"
                  stroke="#F6F6F6"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="84" cy="144" r="17" fill="#080816" stroke="#F6F6F6" strokeWidth="7" />
                <circle cx="178" cy="144" r="17" fill="#080816" stroke="#F6F6F6" strokeWidth="7" />
              </svg>
              {cart.covers.map((src, i) =>
                src ? <img key={i} className="cvr" data-i={i} alt="" src={src} /> : null,
              )}
              <svg className="cf" viewBox="0 0 240 170" aria-hidden="true">
                <path
                  d="M26 46H226L200 114H56Z"
                  fill="#DF1A90"
                  stroke="#F6F6F6"
                  strokeWidth="8"
                  strokeLinejoin="round"
                />
                <path
                  d="M62 62L72 102M104 62V102M146 62V102M188 62L178 102"
                  stroke="rgba(255,255,255,.35)"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </Slide>
  );
}

export function ClosingSlide({ bg, body }: { bg: SlideBg; body?: string }) {
  const { t } = useI18n();
  return (
    <Slide
      bg={bg}
      label={t('sec.closing')}
      decor={
        <Blob style={{ width: 280, height: 280, background: '#DF1A90', left: -100, bottom: -90 }} />
      }
    >
      <div className="kick r">{t('closing.kick')}</div>
      <h2 className="r">{t('closing.title')}</h2>
      <p className="r">{body ?? t('closing.body')}</p>
      <div className="closer r">{t('closing.closer')}</div>
      <p className="r">{t('closing.thanks')}</p>
      <div className="r">
        <span className="pill fl">
          <img src={SHARED_ASSETS.beyonderLogo} alt="Beyonder" />
        </span>
      </div>
    </Slide>
  );
}
