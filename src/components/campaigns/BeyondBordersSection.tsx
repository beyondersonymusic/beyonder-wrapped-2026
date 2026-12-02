import type { PublicBeyondBordersProject } from '../../types/editorial';
import { useI18n } from '../../i18n/useI18n';
import type { SlideBg } from '../../utils/wrapped';
import { InfiniteCarousel } from '../ui/InfiniteCarousel';
import { Slide } from '../wrapped/Slide';

/** Globo decorativo (SVG + CSS). No representa geografía exacta. */
function Globe() {
  return (
    <svg className="bb-globe" viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="86" className="bb-g-sphere" />
      <g className="bb-g-meridians">
        {[0, 1, 2, 3].map((i) => (
          <ellipse
            key={i}
            cx="100"
            cy="100"
            rx="86"
            ry="86"
            style={{ animationDelay: `${-i * 2}s` }}
          />
        ))}
      </g>
      {[-52, -26, 0, 26, 52].map((y) => (
        <ellipse
          key={y}
          cx="100"
          cy={100 + y}
          rx={Math.sqrt(86 * 86 - y * y)}
          ry={Math.max(4, 16 - Math.abs(y) / 5)}
          className="bb-g-parallel"
        />
      ))}
      <circle cx="58" cy="78" r="5" className="bb-g-dot" />
      <circle cx="128" cy="62" r="5" className="bb-g-dot d2" />
      <circle cx="140" cy="122" r="5" className="bb-g-dot d3" />
      <circle cx="82" cy="134" r="5" className="bb-g-dot d4" />
    </svg>
  );
}

interface BeyondBordersSectionProps {
  bg: SlideBg;
  projects: PublicBeyondBordersProject[];
}

/**
 * Proyectos destacados de otras regiones (Beyond Borders). Se filtra por región activa antes de llegar
 * aquí; si no queda ningún proyecto no se renderiza. Las tarjetas usan colores propios (no heredan de
 * la sección contenedora) para garantizar el contraste en las seis regiones.
 */
export function BeyondBordersSection({ bg, projects }: BeyondBordersSectionProps) {
  const { t, lang } = useI18n();
  if (!projects.length) return null;
  return (
    <Slide bg={bg} className="bb" label="Beyond Borders">
      <div className="bb-intro">
        <Globe />
        <div className="kick r">Beyond Borders</div>
        <h2 className="r">{t('bb.title')}</h2>
        <p className="r bb-lead">{t('bb.desc')}</p>
      </div>
      <InfiniteCarousel label={t('bb.carousel')} name="beyond_borders" speed={32}>
        {projects.map((p) => {
          const L = lang === 'en' && p.en ? p.en : p;
          const title = L.title ?? p.title;
          const name = [p.artist, title].filter(Boolean).join(' — ');
          return (
            <article key={p.id} className="bb-card" aria-label={name}>
              <div className={p.image ? 'bb-media' : 'bb-media noimg'}>
                {p.image ? (
                  <img src={p.image} alt={t('hl.shot', { name })} loading="lazy" decoding="async" />
                ) : (
                  <span className="bb-ph" aria-hidden="true">
                    {p.capability}
                  </span>
                )}
                <span className="bb-origin">{L.originLabel}</span>
              </div>
              <div className="bb-body">
                <span className="bb-cap">{p.capability}</span>
                {p.artist && <p className="bb-ar">{p.artist}</p>}
                <h3>{title}</h3>
                {p.inDevelopment && <span className="bb-dev">{t('bb.dev')}</span>}
                <p className="bb-d">{L.description}</p>
                {p.link && (
                  <a
                    href={p.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t('hl.ctaAria', { name })}
                  >
                    {t('bb.link')}
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </InfiniteCarousel>
      <p className="closer r bb-close">{t('bb.close')}</p>
    </Slide>
  );
}
