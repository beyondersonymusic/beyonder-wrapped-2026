import type {
  CountEntry,
  GlobalLaunchArtist,
  GlobalLaunches,
  LregExtras,
  RegionId,
} from '../../types/region';
import { COUNTRY_EN } from '../../i18n/dictionary';
import { useI18n } from '../../i18n/useI18n';
import { fmt, initials, type SlideBg } from '../../utils/wrapped';
import { InfiniteCarousel } from '../ui/InfiniteCarousel';
import { StarShape } from '../ui/Shapes';
import { Slide } from '../wrapped/Slide';

const GRADIENTS = [
  'linear-gradient(160deg,#DF1A90,#8A008A)',
  'linear-gradient(160deg,#080816,#8A008A)',
  'linear-gradient(160deg,#AAE800,#080816)',
];

/** Claves de región de Sam → id de región del proyecto. */
const SAM_KEY_TO_ID: Record<string, RegionId> = {
  USL: 'usl',
  México: 'mexico',
  CAC: 'cac',
  '5020': 'records5020',
  Chile: 'chile',
  Argentina: 'argentina',
};
const ID_TO_SAM_KEY = Object.fromEntries(Object.entries(SAM_KEY_TO_ID).map(([k, v]) => [v, k]));

interface GlobalCardProps {
  artist: GlobalLaunchArtist;
  index: number;
  /** Región activa; null en LREG (la tarjeta muestra el total del artista). */
  regionId: RegionId | null;
}

/**
 * Tarjeta de un artista de lanzamientos globales. Separa tres conteos que no deben mezclarse:
 *  1) actividades de la región activa, 2) actividades totales del artista en todos los mercados y
 *  3) países participantes. El enlace solo se presenta como campaña local si se validó como tal.
 */
function GlobalCard({ artist: a, index, regionId }: GlobalCardProps) {
  const { t, lang } = useI18n();
  const regionName = regionId ? t(`region.${regionId}.title`) : '';
  const activeKey = regionId ? ID_TO_SAM_KEY[regionId] : null;
  const country = (name: string) => (lang === 'en' ? (COUNTRY_EN[name] ?? name) : name);
  const regionLabel = (key: string) => {
    const id = SAM_KEY_TO_ID[key];
    return id ? t(`region.${id}.title`) : key;
  };
  const link = a.link;
  const regionLabelOrRaw = (c: string) => {
    const id =
      SAM_KEY_TO_ID[c] ??
      (Object.values(SAM_KEY_TO_ID).includes(c as RegionId) ? (c as RegionId) : null);
    return id ? t(`region.${id}.title`) : country(c);
  };
  const otherWhere = link?.scope === 'other' && link.country ? regionLabelOrRaw(link.country) : '';
  const ctaLabel = !link
    ? ''
    : link.scope === 'local'
      ? t('gl.cta.local')
      : link.scope === 'shared'
        ? t('gl.cta.shared')
        : t('gl.cta.other', { where: otherWhere });
  const here = regionId ? a.regionCount : a.total;
  const hereLabel = regionId
    ? t(here === 1 ? 'gl.hereOne' : 'gl.hereMany', { n: here, region: regionName })
    : t('gl.totalAll', { n: here });
  return (
    <article className="glc" aria-label={a.artist}>
      <div className="glc-media" style={{ background: GRADIENTS[index % 3] }}>
        {a.image ? (
          <img
            src={a.image}
            alt={t('gl.shot', { artist: a.artist })}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        ) : (
          <span className="hc-art" aria-hidden="true">
            {initials(a.artist)}
          </span>
        )}
        <span className="glc-badge">{t('gl.badge')}</span>
        <div className="glc-ar">{a.artist}</div>
      </div>
      <div className="glc-body">
        <p className="glc-here">{hereLabel}</p>
        {regionId && a.total > a.regionCount && (
          <p className="glc-tot">{t('gl.total', { n: a.total })}</p>
        )}
        <p className="glc-cap">{t('gl.regionsLabel')}</p>
        <ul className="glc-chips" aria-label={t('gl.byRegion')}>
          {a.byRegion.map(([k, n]) => (
            <li key={k} className={k === activeKey ? 'on' : undefined}>
              {regionLabel(k)} · {n}
            </li>
          ))}
        </ul>
        <p className="glc-cap">{t('gl.countriesLabel')}</p>
        <ul className="glc-chips ct" aria-label={t('gl.countriesAria')}>
          {a.countries.map(([k, n]) => (
            <li key={k}>
              {country(k)} · {n}
            </li>
          ))}
        </ul>
        {link && (
          <>
            {link.scope === 'other' && (
              <p className="glc-note">{t('gl.otherNote', { where: otherWhere })}</p>
            )}
            <a
              className="hc-cta"
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('hl.ctaAria', { name: a.artist })}
            >
              {ctaLabel}
            </a>
          </>
        )}
      </div>
    </article>
  );
}

interface GlobalLaunchesSlideProps {
  bg: SlideBg;
  /** Región activa (null en LREG). */
  regionId: RegionId | null;
  launches: GlobalLaunches;
  /** Solo LREG: reparto por región y países. */
  lreg?: Pick<LregExtras, 'globalByRegion' | 'globalCountries'>;
}

/**
 * «Lanzamientos globales»: sección propia (no se fusiona con Beyond Borders ni Our Greatest Hits).
 * Se oculta sin contenido aplicable (5020 no tiene bloque D.gl). Solo se muestran los artistas con
 * landing (imagen), como en los HTML de Sam; el total de actividades es el de la región.
 */
export function GlobalLaunchesSlide({ bg, regionId, launches, lreg }: GlobalLaunchesSlideProps) {
  const { t, lang } = useI18n();
  const visible = launches.artists.filter((a) => a.image);
  if (!visible.length) return null;
  const regionName = regionId ? t(`region.${regionId}.title`) : '';
  const country = (name: string) => (lang === 'en' ? (COUNTRY_EN[name] ?? name) : name);
  return (
    <Slide
      bg={bg}
      className="gl"
      label={t('sec.global')}
      decor={
        <StarShape style={{ width: 90, height: 90, right: -22, top: 40, background: '#AAE800' }} />
      }
    >
      <div className="kick r">{t('gl.kick')}</div>
      <h2 className="r">{regionId ? t('gl.title', { region: regionName }) : t('gl.titleAll')}</h2>
      <p className="r gl-lead">{t('gl.lead', { n: fmt(launches.total), a: visible.length })}</p>
      <p className="sm r gl-explain">
        {regionId ? t('gl.explain', { region: regionName }) : t('gl.explainAll')}
      </p>
      {lreg && (
        <ul className="gl-regs r" aria-label={t('gl.byRegion')}>
          {lreg.globalByRegion.map((x) => (
            <li key={x.id}>
              <b>{x.n}</b>
              <span>{t(`region.${x.id}.title`)}</span>
            </li>
          ))}
        </ul>
      )}
      <InfiniteCarousel label={t('gl.carousel')} speed={32}>
        {visible.map((a, i) => (
          <GlobalCard key={a.artist} artist={a} index={i} regionId={regionId} />
        ))}
      </InfiniteCarousel>
      {lreg && lreg.globalCountries.length > 0 && (
        <>
          <div className="kick r" style={{ marginTop: 14 }}>
            {t('gl.byCountry')}
          </div>
          <ul className="glc-chips ct r gl-ctr" aria-label={t('gl.countriesAria')}>
            {lreg.globalCountries.map(([k, n]: CountEntry) => (
              <li key={k}>
                {country(k)} · {n}
              </li>
            ))}
          </ul>
        </>
      )}
    </Slide>
  );
}
