import { ExternalLink } from 'lucide-react';
import type { LatinGrammyWinner } from '../../types/region';
import { useI18n } from '../../i18n/useI18n';
import { initials, titleCase } from '../../utils/wrapped';

interface GrammyCardProps {
  winner: LatinGrammyWinner;
  /** Oculta número de premios y categorías (cifras en disputa). */
  hideDetails?: boolean;
}

/** Tarjeta de obra premiada con CTA «Escuchar en Spotify» (enlace verificado por título). */
export function GrammyCard({ winner: w, hideDetails }: GrammyCardProps) {
  const { t, lang } = useI18n();
  const work = lang === 'en' && w.workEn ? w.workEn : w.work;
  const categories = lang === 'en' && w.categoriesEn ? w.categoriesEn : w.categories;
  return (
    <div className="gc">
      <div className="gi">
        {w.image ? (
          <img src={w.image} alt="" loading="lazy" decoding="async" draggable={false} />
        ) : (
          <div className="ph0">{initials(w.artist)}</div>
        )}
      </div>
      <div className="ga">{titleCase(w.artist)}</div>
      <div className="gn">
        {hideDetails ? (
          'Latin Grammy 2026 🏆'
        ) : (
          <>
            {w.awards} {w.awards > 1 ? t('grammy.many') : t('grammy.one')} 🏆
          </>
        )}
      </div>
      <div className="gt">{work}</div>
      {!hideDetails && <div className="gp">{categories}</div>}
      {w.spotifyUrl && (
        <a
          className="gc-sp"
          href={w.spotifyUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t('spotify.aria', {
            title: work.replace(/^[^:]+:\s*/, ''),
            artist: w.artist,
          })}
        >
          {t('spotify.link')}
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
