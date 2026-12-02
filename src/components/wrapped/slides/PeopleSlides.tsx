import type { TeamAward } from '../../../types/region';
import { useI18n } from '../../../i18n/useI18n';
import type { SlideBg } from '../../../utils/wrapped';
import { Blob } from '../../ui/Shapes';
import { Slide } from '../Slide';

interface TeamSlideProps {
  bg: SlideBg;
  awards: TeamAward[];
  starGif?: string;
}

/**
 * The People Behind the Music: premios simbólicos para cada integrante, con dedicatorias basadas en
 * contribuciones documentadas. Sin cifras, rankings ni comparaciones; mismo tratamiento visual para
 * todos y tarjetas centradas cuando el número es impar.
 */
export function TeamSlide({ bg, awards, starGif }: TeamSlideProps) {
  const { t, lang } = useI18n();
  return (
    <Slide
      bg={bg}
      className="team"
      label="The People Behind the Music"
      decor={
        <Blob style={{ width: 200, height: 200, background: '#AAE800', right: -60, top: -50 }} />
      }
    >
      <div className="kick r">{t('team.kick')}</div>
      <h2 className="r">The People Behind the Music</h2>
      {starGif && <img className="gif r" alt="" src={starGif} loading="lazy" decoding="async" />}
      {awards.length > 0 && (
        <ul className="aw-grid" aria-label={t('team.aria')}>
          {awards.map((a) => (
            <li key={a.name} className="aw-card r">
              <span className="tm-av" aria-hidden="true">
                <i className="dk" />
                <span className="tm-lb">
                  {a.name.trim().charAt(0).toLowerCase()}
                  <i />
                </span>
              </span>
              <span className="aw-emoji" aria-hidden="true">
                {a.emoji}
              </span>
              <h3 className="aw-name">{a.name}</h3>
              <p className="aw-title">{lang === 'en' ? a.titleEn : a.title}</p>
              <p className="aw-ded">{lang === 'en' ? a.dedicationEn : a.dedication}</p>
            </li>
          ))}
        </ul>
      )}
      <p className="r">{t('team.thanks')}</p>
    </Slide>
  );
}
