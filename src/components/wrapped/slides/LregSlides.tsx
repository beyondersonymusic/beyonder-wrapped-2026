import { Link } from 'react-router';
import type { CountEntry, LregExtras, RegionId } from '../../../types/region';
import type { PublicHighlight } from '../../../types/editorial';
import { DICTIONARY, MONTHS } from '../../../i18n/dictionary';
import { useI18n } from '../../../i18n/useI18n';
import { REGIONS } from '../../../data/regions';
import { fmt, initials, type SlideBg } from '../../../utils/wrapped';
import { track } from '../../../lib/analytics';
import { HighlightCard } from '../../campaigns/HighlightCard';
import { InfiniteCarousel } from '../../ui/InfiniteCarousel';
import { Blob, StarShape } from '../../ui/Shapes';
import { Slide } from '../Slide';

/** Colores de las tarjetas «Snapshot por región» (de Sam). [fondo, texto] */
const REGION_COLORS: Record<RegionId, [string, string]> = {
  usl: ['#DF1A90', '#FFFFFF'],
  mexico: ['#AAE800', '#080816'],
  cac: ['#F6F6F6', '#080816'],
  records5020: ['#8A008A', '#FFFFFF'],
  chile: ['#7EC8FF', '#080816'],
  argentina: ['#FFB020', '#080816'],
};

const pathOf = (id: RegionId) => REGIONS.find((r) => r.id === id)?.path ?? id;

/** «El año de cada región»: enlaces internos a los seis Wrapped (sustituyen a los Artifacts de Sam). */
export function LregRegionsSlide({ bg, regions }: { bg: SlideBg; regions: LregExtras['regions'] }) {
  const { t } = useI18n();
  return (
    <Slide bg={bg} className="lr-regs" label={t('lreg.regionsTitle')}>
      <div className="kick r">{t('lreg.regionsKick')}</div>
      <h2 className="r">{t('lreg.regionsTitle')}</h2>
      <ul className="rgl" aria-label={t('lreg.regionsAria')}>
        {regions.map((r, i) => (
          <li key={r.id}>
            <Link
              className="rgc2 r"
              to={`/${pathOf(r.id)}`}
              onClick={() => track('region_click', { target_region: pathOf(r.id) })}
              style={{ transitionDelay: `${i * 70}ms` }}
            >
              <b>{t(`region.${r.id}.name`)}</b>
              <span>
                <i data-c={r.tasks}>0</i> {t('lreg.regionTasks')}
              </span>
              <em>{t('lreg.regionCta')} →</em>
            </Link>
          </li>
        ))}
      </ul>
    </Slide>
  );
}

/** «Snapshot por región»: actividades, categorías y lanzamientos globales de cada región. */
export function LregSnapshotSlide({
  bg,
  snapshot,
}: {
  bg: SlideBg;
  snapshot: LregExtras['snapshot'];
}) {
  const { t, lang } = useI18n();
  const dict = DICTIONARY[lang] as Record<string, string>;
  return (
    <Slide bg={bg} className="lr-snap" label={t('lreg.snapTitle')}>
      <div className="kick r">{t('lreg.snapKick')}</div>
      <h2 className="r">{t('lreg.snapTitle')}</h2>
      <ul className="lr-sn-list">
        {snapshot.map((s, i) => {
          const [back, ink] = REGION_COLORS[s.id];
          const dark = ink === '#FFFFFF';
          return (
            <li
              key={s.id}
              className="lr-sn r"
              style={{ background: back, color: ink, transitionDelay: `${i * 70}ms` }}
            >
              <div className="lr-sn-h">
                <b>{t(`region.${s.id}.name`)}</b>
                <span>
                  <b>{fmt(s.tasks)}</b> {t('lreg.regionTasks')}
                </span>
              </div>
              <div className="lr-sn-c">
                {s.types.map(([label, n]: CountEntry) => (
                  <span
                    key={label}
                    style={{ background: dark ? 'rgba(255,255,255,.2)' : 'rgba(8,8,22,.12)' }}
                  >
                    {dict[`act.${label}`] ?? label} · {n}
                  </span>
                ))}
              </div>
              {s.globals > 0 && (
                <div className="lr-sn-g">{t('lreg.snapGlobals', { n: s.globals })}</div>
              )}
            </li>
          );
        })}
      </ul>
    </Slide>
  );
}

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const baseUrl = (u?: string) => (u ?? '').replace(/[?#].*$/, '').replace(/\/+$/, '');

/**
 * «Lo que sacamos al mundo»: las mejores campañas de nuestra curaduría (primero) complementadas con la
 * selección regional de Sam, sin duplicados (mismo enlace o mismo artista).
 */
export function LregCampaignsSlide({
  bg,
  curated,
  campaigns,
}: {
  bg: SlideBg;
  curated: PublicHighlight[];
  campaigns: LregExtras['campaigns'];
}) {
  const { t, lang } = useI18n();
  const seenUrls = new Set(curated.map((h) => baseUrl(h.link)).filter(Boolean));
  const seenArtists = new Set(curated.map((h) => norm(h.artist ?? '')).filter(Boolean));
  const extra = campaigns.filter((c) => {
    if (seenUrls.has(baseUrl(c.url))) return false;
    const a = norm(c.artist ?? '');
    return !(a && seenArtists.has(a));
  });
  const regionBadge = (h: PublicHighlight) =>
    h.region ? t(`region.${h.region}.title`) : undefined;
  return (
    <Slide
      bg={bg}
      className="gh lr-camp"
      label={t('lreg.campTitle')}
      decor={
        <StarShape style={{ width: 84, height: 84, left: -20, top: 40, background: '#AAE800' }} />
      }
    >
      <div className="kick r">{t('lreg.campKick')}</div>
      <h2 className="r">{t('lreg.campTitle')}</h2>
      <p className="r gh-sub">{t('lreg.campLead')}</p>
      <InfiniteCarousel label={t('lreg.campCarousel')} name="lreg_campaigns" speed={34}>
        {curated.map((h, i) => (
          <HighlightCard key={h.id} highlight={h} index={i} badge={regionBadge(h)} />
        ))}
        {extra.map((c, i) => {
          const name = [c.artist, c.title].filter(Boolean).join(' — ');
          return (
            <article className="hc" key={`${c.region}-${c.url}`} aria-label={name}>
              <div
                className="hc-media"
                style={{
                  background: [
                    'linear-gradient(160deg,#DF1A90,#8A008A)',
                    'linear-gradient(160deg,#080816,#8A008A)',
                    'linear-gradient(160deg,#AAE800,#080816)',
                  ][(curated.length + i) % 3],
                }}
              >
                {c.image ? (
                  <img
                    src={c.image}
                    alt={t('hl.shot', { name })}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                ) : (
                  <span className="hc-art" aria-hidden="true">
                    {initials(c.artist ?? c.title)}
                  </span>
                )}
                <span className="hc-per">{t(`region.${c.region}.title`)}</span>
                <span className="hc-kind">
                  {MONTHS[lang].short[c.month]}
                  {c.platform ? ` · ${c.platform}` : ''}
                </span>
              </div>
              <div className="hc-body">
                {c.artist && <p className="hc-ar">{c.artist}</p>}
                <h3>{c.title}</h3>
                <a
                  className="hc-cta"
                  href={c.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t('hl.ctaAria', { name })}
                >
                  {t('lreg.campView')}
                </a>
              </div>
            </article>
          );
        })}
      </InfiniteCarousel>
    </Slide>
  );
}

const COLLAB = [
  { e: '💬', k: 'c1' },
  { e: '🎸', k: 'c2' },
  { e: '🏆', k: 'c3' },
  { e: '💛', k: 'c4' },
  { e: '📊', k: 'c5' },
  { e: '🧩', k: 'c6' },
] as const;

/** «Lo que armamos juntos»: colaboración regional (oficina regional + Beyonder). */
export function LregCollabSlide({ bg }: { bg: SlideBg }) {
  const { t } = useI18n();
  return (
    <Slide
      bg={bg}
      className="lr-collab"
      label={t('lreg.collabTitle')}
      decor={
        <Blob style={{ width: 240, height: 240, background: '#FF6FC0', right: -90, top: -60 }} />
      }
    >
      <div className="kick r">{t('lreg.collabKick')}</div>
      <h2 className="r">{t('lreg.collabTitle')}</h2>
      <ul className="lr-cl r" aria-label={t('lreg.collabAria')}>
        {COLLAB.map(({ e, k }) => (
          <li key={k}>
            <span className="lr-cl-e" aria-hidden="true">
              {e}
            </span>
            <div>
              <b>{t(`lreg.${k}.t`)}</b>
              <span>{t(`lreg.${k}.d`)}</span>
            </div>
            <em>{t(`lreg.${k}.w`)}</em>
          </li>
        ))}
      </ul>
      <p className="r lr-cl-close">{t('lreg.collabClose')}</p>
    </Slide>
  );
}
