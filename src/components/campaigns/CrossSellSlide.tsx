import type { RegionId } from '../../types/region';
import { REGIONS } from '../../data/regions';
import { useI18n } from '../../i18n/useI18n';
import type { SlideBg } from '../../utils/wrapped';
import { RegionCard } from '../hub/RegionCard';
import { InfiniteCarousel } from '../ui/InfiniteCarousel';
import { Slide } from '../wrapped/Slide';

/**
 * Cross-selling al final de cada Wrapped regional: carrusel con las cinco regiones restantes (orden del
 * hub), reutilizando las tarjetas de vinilo del hub. No existe en LREG ni lista a LREG.
 */
export function CrossSellSlide({ bg, current }: { bg: SlideBg; current: RegionId }) {
  const { t } = useI18n();
  const others = REGIONS.filter((r) => r.id !== current);
  return (
    <Slide bg={bg} className="xr" label={t('xr.title')}>
      <div className="kick r">{t('xr.eyebrow')}</div>
      <h2 className="r">{t('xr.title')}</h2>
      <p className="r">{t('xr.desc')}</p>
      <InfiniteCarousel label={t('xr.carousel')} name="cross_sell" speed={30}>
        {others.map((r, i) => (
          <div className="xr-card" key={r.id}>
            <RegionCard region={r} index={i} total={others.length} trackAs="cross_sell_click" />
          </div>
        ))}
      </InfiniteCarousel>
    </Slide>
  );
}
