import type { PublicRegionEditorial, TransversalBlock } from '../../../types/editorial';
import type { RegionContent } from '../../../types/region';
import { useI18n } from '../../../i18n/useI18n';
import type { SlideBg } from '../../../utils/wrapped';
import { HighlightCard } from '../../campaigns/HighlightCard';
import { InfiniteCarousel } from '../../ui/InfiniteCarousel';
import { StarShape } from '../../ui/Shapes';
import { GrammyCard } from '../GrammyCard';
import { Slide } from '../Slide';

interface GrammySlideProps {
  bg: SlideBg;
  latinGrammy: RegionContent['latinGrammy'];
  hideDetails?: boolean;
}

export function GrammySlide({ bg, latinGrammy, hideDetails }: GrammySlideProps) {
  const { t, lang } = useI18n();
  const W = latinGrammy.winners;
  const P = latinGrammy.presence;
  const decor = (
    <StarShape style={{ width: 120, height: 120, right: -24, top: 14, background: '#DF1A90' }} />
  );
  if (W.length) {
    return (
      <Slide bg={bg} label={t('sec.grammy')} decor={decor}>
        <div className="kick r">{t('grammy.kick')}</div>
        <h2 className="r">{t('grammy.title')}</h2>
        {W.length >= 3 ? (
          <InfiniteCarousel label={t('grammy.region')} name="latin_grammy" speed={40}>
            {W.map((w) => (
              <GrammyCard key={w.artist} winner={w} hideDetails={hideDetails} />
            ))}
          </InfiniteCarousel>
        ) : (
          <div className="gc-row r">
            {W.map((w) => (
              <GrammyCard key={w.artist} winner={w} hideDetails={hideDetails} />
            ))}
          </div>
        )}
        {P.length > 0 && (
          <>
            <div className="kick r" style={{ marginTop: 22 }}>
              {t('grammy.also')}
            </div>
            <div className="gr r">
              {P.map((p) => (
                <b key={p.artist}>🎤 {p.artist}</b>
              ))}
            </div>
          </>
        )}
      </Slide>
    );
  }
  return (
    <Slide bg={bg} label={t('sec.grammy')} decor={decor}>
      <div className="kick r">{t('grammy.kick')}</div>
      <h2 className="r">{t('grammy.noAward')}</h2>
      <p className="r">{t('grammy.noAwardBody')}</p>
      {P.map((p) => (
        <div className="ev r" key={p.artist}>
          <b>{p.artist}</b>
          <span>{lang === 'en' && p.eventEn ? p.eventEn : p.event}</span>
        </div>
      ))}
    </Slide>
  );
}

/**
 * Our Greatest Hits: carrusel infinito con autodesplazamiento (lógica compartida con Latin Grammy).
 * Los destacados van primero; sin distribución mensual forzada.
 */
export function GreatestHitsSlide({
  bg,
  editorial,
}: {
  bg: SlideBg;
  editorial: PublicRegionEditorial;
}) {
  const { t, lang } = useI18n();
  const intro = lang === 'en' ? { ...editorial.intro, ...editorial.introEn } : editorial.intro;
  return (
    <Slide
      bg={bg}
      className="gh"
      label="Our Greatest Hits"
      decor={
        <StarShape style={{ width: 84, height: 84, left: -20, top: 40, background: '#AAE800' }} />
      }
    >
      <div className="kick r">{intro.kicker}</div>
      <h2 className="r">{intro.headline}</h2>
      <p className="r gh-sub">{intro.subhead}</p>
      <InfiniteCarousel
        label={t('hl.carousel', { name: intro.headline })}
        name="greatest_hits"
        speed={34}
      >
        {editorial.highlights.map((h, i) => (
          <HighlightCard key={h.id} highlight={h} index={i} />
        ))}
      </InfiniteCarousel>
    </Slide>
  );
}

/** Bloque transversal cualitativo (p. ej. las dos newsletters semanales de CAC). */
export function TransversalSlide({ bg, block }: { bg: SlideBg; block: TransversalBlock }) {
  const { t, lang } = useI18n();
  const b = lang === 'en' && block.en ? { ...block, ...block.en } : block;
  const cards = block.cards?.map((c, i) => ({ ...c, ...(lang === 'en' ? b.cards?.[i] : {}) }));
  return (
    <Slide
      bg={bg}
      className="tb"
      label={b.title}
      decor={
        <StarShape style={{ width: 96, height: 96, right: -22, top: 36, background: '#FF6FC0' }} />
      }
    >
      <div className="kick r">{b.kicker}</div>
      <h2 className="r">{b.title}</h2>
      <p className="r">{b.body}</p>
      {block.image && (
        <figure className="tb-shot r">
          <img
            src={block.image}
            alt={block.imageAlt ?? b.title}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        </figure>
      )}
      {cards && (
        <div className="tb-cards">
          {cards.map((c) => (
            <article className="tb-card r" key={c.title}>
              {c.logo && <img src={c.logo} alt={c.logoAlt ?? ''} loading="lazy" decoding="async" />}
              <h3>{c.title}</h3>
              <p>{c.body}</p>
            </article>
          ))}
        </div>
      )}
      {b.chips && (
        <ul className="tb-chips r" aria-label={t('hl.markets')}>
          {b.chips.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      )}
      {b.footnote && <p className="sm r tb-foot">{b.footnote}</p>}
    </Slide>
  );
}
