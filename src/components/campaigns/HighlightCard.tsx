import type { PublicHighlight } from '../../types/editorial';
import { translatePeriod } from '../../i18n/dictionary';
import { useI18n } from '../../i18n/useI18n';
import { localized, periodRange } from '../../utils/editorial';
import { initials } from '../../utils/wrapped';

const GRADIENTS = [
  'linear-gradient(160deg,#DF1A90,#8A008A)',
  'linear-gradient(160deg,#080816,#8A008A)',
  'linear-gradient(160deg,#AAE800,#080816)',
];

/**
 * Tarjeta de proyecto del carrusel Our Greatest Hits (300–340 px). Con preview real muestra la captura;
 * sin preview usa una variante tipográfica que no simula una captura. Colores propios: no dependen de la
 * sección contenedora.
 */
export function HighlightCard({
  highlight: h,
  index,
  badge,
}: {
  highlight: PublicHighlight;
  index: number;
  /** Sustituye al periodo en la etiqueta superior (p. ej. la región en LREG). */
  badge?: string;
}) {
  const { t, lang } = useI18n();
  const L = localized(h, lang);
  const name = [h.artist, L.title].filter(Boolean).join(' — ');
  const range = h.kind === 'weekly-newsletter' ? periodRange(h.period) : null;
  const period = translatePeriod(h.period, lang);
  return (
    <article className="hc" aria-label={name}>
      <div className="hc-media" style={{ background: GRADIENTS[index % 3] }}>
        {h.image ? (
          <img
            src={h.image}
            alt={t('hl.shot', { name })}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        ) : (
          <span className="hc-art" aria-hidden="true">
            {initials(h.artist ?? h.title)}
          </span>
        )}
        <span className="hc-per">{badge ?? period}</span>
        <span className="hc-kind">{t(`kind.${h.kind}`)}</span>
      </div>
      <div className="hc-body">
        {h.artist && <p className="hc-ar">{h.artist}</p>}
        <h3>{L.title}</h3>
        <p className="hc-d">{L.description}</p>
        {range && (
          <ol className="hl-weeks" aria-label={t('hl.active', { period })}>
            {['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N'].map((m, i) => (
              <li key={i} className={i >= range[0] && i <= range[1] ? 'on' : undefined}>
                {m}
              </li>
            ))}
          </ol>
        )}
        {L.tags && (
          <ul className="hc-tags">
            {L.tags.map((tg) => (
              <li key={tg}>{tg}</li>
            ))}
          </ul>
        )}
        {h.members && h.members.length > 0 && (
          <ul className="hc-m" aria-label={t('hl.includes', { n: h.members.length })}>
            {h.members.map((m) => {
              const title = lang === 'en' && m.titleEn ? m.titleEn : m.title;
              return (
                <li key={`${m.artist}-${m.title}`}>
                  {m.link ? (
                    <a
                      href={m.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t('hl.ctaAria', { name: `${m.artist} — ${title}` })}
                    >
                      <b>{m.artist}</b> · {title} ↗
                    </a>
                  ) : (
                    <>
                      <b>{m.artist}</b> · {title}
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {h.link && (
          <a
            className="hc-cta"
            href={h.link}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('hl.ctaAria', { name })}
          >
            {t('hl.cta')}
          </a>
        )}
      </div>
    </article>
  );
}
