import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { HubRegionConfig, RegionId } from '../../types/region';
import { SHARED_ASSETS } from '../../data/assets';
import { useI18n } from '../../i18n/useI18n';
import { track } from '../../lib/analytics';

/** Motivo gráfico de cada funda, tomado de las formas de los prototipos. */
const MOTIF: Record<
  RegionId,
  { kind: 'check' | 'star' | 'blob' | 'dots'; color: string; style: CSSProperties }
> = {
  usl: {
    kind: 'check',
    color: '#080816',
    style: { width: 132, height: 132, right: -36, bottom: -40, opacity: 0.85 },
  },
  mexico: {
    kind: 'star',
    color: '#DF1A90',
    style: { width: 150, height: 150, right: -38, bottom: -44 },
  },
  cac: {
    kind: 'blob',
    color: '#AAE800',
    style: { width: 170, height: 170, right: -60, bottom: -70 },
  },
  records5020: {
    kind: 'dots',
    color: '#080816',
    style: { width: 150, height: 150, right: -30, bottom: -30 },
  },
  chile: {
    kind: 'star',
    color: '#FF6FC0',
    style: { width: 140, height: 140, right: -32, bottom: -40 },
  },
  argentina: {
    kind: 'blob',
    color: '#8A008A',
    style: { width: 170, height: 170, right: -64, bottom: -70 },
  },
};

function Motif({ id }: { id: RegionId }) {
  const m = MOTIF[id];
  if (m.kind === 'dots') {
    return (
      <div
        aria-hidden="true"
        className="absolute"
        style={{
          ...m.style,
          backgroundImage: `radial-gradient(${m.color} 28%, transparent 30%)`,
          backgroundSize: '18px 18px',
          opacity: 0.8,
        }}
      />
    );
  }
  const cls = m.kind === 'check' ? 'shape-check' : m.kind === 'star' ? 'shape-star' : 'shape-blob';
  return (
    <div
      aria-hidden="true"
      className={`absolute ${cls}`}
      style={{ ...m.style, ...(m.kind === 'check' ? { color: m.color } : { background: m.color }) }}
    />
  );
}

/** Funda de vinilo con la identidad de la región. El disco sale de la funda al hover o al tocar. */
export function RegionCard({
  region,
  index,
  total = 6,
  trackAs = 'region_click',
}: {
  region: HubRegionConfig;
  index: number;
  /** Total para la numeración «01 / 0N» (el hub usa 6; el cross-selling, 5). */
  total?: number;
  /** Evento de analítica al elegir la región (hub: region_click; cross-selling: cross_sell_click). */
  trackAs?: 'region_click' | 'cross_sell_click';
}) {
  const { t } = useI18n();
  const { theme } = region;
  const darkSurface = theme.ink.toLowerCase() === '#f6f6f6';
  return (
    <Link
      to={`/${region.path}`}
      onClick={() => track(trackAs, { target_region: region.path })}
      className="sleeve-card group relative block rounded-[28px] focus-visible:outline-offset-8"
      aria-label={t('card.aria', { name: t(`region.${region.id}.label`) })}
    >
      <div className="@container relative aspect-[5/6] w-full sm:aspect-square">
        {/* Disco que asoma por la derecha */}
        <div
          className="disc-wrap absolute inset-y-[7%] right-[4%] aspect-square"
          aria-hidden="true"
        >
          <div className="disc-spin vinyl-disc relative h-full w-full">
            <div
              className="absolute inset-[34%] grid place-items-center rounded-full"
              style={{ background: '#F6F6F6' }}
            >
              <img src={SHARED_ASSETS.beyonderMark} alt="" className="w-[58%]" />
            </div>
          </div>
        </div>

        {/* Funda */}
        <div
          className="sleeve absolute inset-0 overflow-hidden rounded-[28px] shadow-[8px_8px_0_rgba(0,0,0,0.45)]"
          style={{ background: theme.surface, color: theme.ink }}
        >
          <Motif id={region.id} />
          <div className="relative flex h-full flex-col p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <span className="font-display text-[11px] font-medium tracking-[0.14em] uppercase opacity-80">
                {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>
            </div>

            <div className="mt-auto">
              <img
                src={region.logo.src}
                alt=""
                className={
                  region.logo.wide ? 'mb-4 h-10 w-auto sm:h-12' : 'mb-4 h-14 w-auto sm:h-16'
                }
                style={darkSurface ? { filter: 'invert(1)' } : undefined}
                loading="lazy"
                decoding="async"
              />
              <p className="font-slab text-[11px] tracking-[0.18em] uppercase opacity-80">
                {t(`region.${region.id}.label`)}
              </p>
              <h3 className="font-display mt-1 text-[min(8cqw,30px)] leading-[1.08] font-bold uppercase text-balance">
                {t(`region.${region.id}.name`)}
              </h3>
              <div className="mt-5 flex items-center justify-between gap-3">
                <span
                  className="inline-flex min-h-11 items-center gap-2 rounded-full py-2 pr-2 pl-4 text-sm font-bold"
                  style={{ background: theme.ink, color: theme.surface }}
                >
                  {t('card.cta')}
                  <span
                    className="cta-arrow grid h-7 w-7 place-items-center rounded-full"
                    style={{ background: theme.accent, color: theme.accentInk }}
                  >
                    <ArrowRight size={16} strokeWidth={2.6} aria-hidden="true" />
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
