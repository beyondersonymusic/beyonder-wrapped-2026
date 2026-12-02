import { Fragment, useMemo, useRef, type ReactNode } from 'react';
import type { CountEntry, RegionConfig, RegionContent } from '../../types/region';
import type { PublicBeyondBordersProject, PublicRegionEditorial } from '../../types/editorial';
import { deriveWrapped, fixConsecutiveBackgrounds, type SlideBg } from '../../utils/wrapped';
import { beyondBordersFor, stickerNames } from '../../utils/editorial';
import { DICTIONARY, MONTHS } from '../../i18n/dictionary';
import { useI18n } from '../../i18n/useI18n';
import { StickersSlide } from './slides/StickersSlide';
import { useWrappedMotion } from '../../hooks/useWrappedMotion';
import { CoverSlide } from './slides/CoverSlide';
import { HeatSlide, MonthsSlide, RallySlide, TasksSlide } from './slides/StatsSlides';
import { TeamSlide } from './slides/PeopleSlides';
import { GrammySlide, GreatestHitsSlide, TransversalSlide } from './slides/HighlightsSlides';
import { ClosingSlide, FiltrCartSlide, TotalsSlide } from './slides/ClosingSlides';
import { BeyondBordersSection } from '../campaigns/BeyondBordersSection';
import { AchievementSlide } from './slides/AchievementSlide';

interface SlideSpec {
  key: string;
  bg: SlideBg;
  cover?: boolean;
  render: (bg: SlideBg) => ReactNode;
}

interface WrappedExperienceProps {
  region: RegionConfig;
  content: RegionContent;
  editorial: PublicRegionEditorial;
  beyondBorders: PublicBeyondBordersProject[];
}

/**
 * Wrapped compartido alimentado por la configuración regional.
 *
 * Orden (fase 03): portada → actividades → peloteo → calendario → equipo → mes por mes →
 * Latin Grammy → Our Greatest Hits → bloques transversales → totales → (CAC: carrito Filtr) →
 * Beyond Borders → regalos (Achievement Card principal, cuando se active; stickers de WhatsApp
 * secundarios) → cierre.
 */
export function WrappedExperience({
  region,
  content,
  editorial,
  beyondBorders,
}: WrappedExperienceProps) {
  const { t, lang } = useI18n();
  const rootRef = useRef<HTMLDivElement>(null);
  const d = useMemo(() => deriveWrapped(content, MONTHS[lang].short), [content, lang]);
  const hidden = content.publicHidden ?? {};
  const bb = useMemo(() => beyondBordersFor(beyondBorders, region.id), [beyondBorders, region.id]);

  const slides = useMemo(() => {
    const list: SlideSpec[] = [
      {
        key: 'cover',
        bg: 'bg-pink',
        cover: true,
        render: (bg) => <CoverSlide region={region} bg={bg} />,
      },
      {
        key: 'tasks',
        bg: 'bg-green',
        render: (bg) => <TasksSlide bg={bg} tasks={content.stats.tasks} />,
      },
      {
        key: 'rally',
        bg: 'bg-purple',
        render: (bg) => (
          <RallySlide
            bg={bg}
            region={region}
            content={content}
            peakCommentsMonth={d.peakCommentsMonth}
          />
        ),
      },
      {
        key: 'heat',
        bg: 'bg-blue',
        render: (bg) => (
          <HeatSlide
            bg={bg}
            rows={d.heatGrid}
            hottest={d.hottest}
            projects={content.hottestDayProjects}
          />
        ),
      },
      {
        key: 'team',
        bg: 'bg-white',
        render: (bg) => <TeamSlide bg={bg} awards={content.teamAwards} starGif={content.starGif} />,
      },
      {
        key: 'months',
        bg: 'bg-blue',
        render: (bg) => <MonthsSlide bg={bg} content={content} peak={d.peakMonth} />,
      },
    ];
    const lg = content.latinGrammy;
    if (lg.winners.length || lg.presence.length) {
      list.push({
        key: 'grammy',
        bg: 'bg-green',
        render: (bg) => (
          <GrammySlide bg={bg} latinGrammy={lg} hideDetails={hidden.grammyAwardDetails} />
        ),
      });
    }
    if (editorial.highlights.length) {
      list.push({
        key: 'greatest-hits',
        bg: 'bg-blue',
        render: (bg) => <GreatestHitsSlide bg={bg} editorial={editorial} />,
      });
    }
    editorial.blocks.forEach((block, i) =>
      list.push({
        key: `block-${block.id}`,
        bg: i % 2 ? 'bg-green' : 'bg-purple',
        render: (bg) => <TransversalSlide bg={bg} block={block} />,
      }),
    );
    list.push({
      key: 'totals',
      bg: 'bg-white',
      render: (bg) => (
        <TotalsSlide
          bg={bg}
          totalLabel={t(`region.${region.id}.name`)}
          landings={hidden.landingTotals ? undefined : content.stats.landings}
          artists={d.artists}
          types={content.activityTypes.map(([l, n]): CountEntry => {
            const base = content.activityLabels?.[l] ?? l;
            return [(DICTIONARY[lang] as Record<string, string>)[`act.${base}`] ?? base, n];
          })}
          platforms={content.platforms}
        />
      ),
    });
    if (content.filtrCart) {
      const cart = content.filtrCart;
      list.push({
        key: 'filtr',
        bg: 'bg-blue',
        render: (bg) => <FiltrCartSlide bg={bg} cart={cart} />,
      });
    }
    if (bb.length) {
      list.push({
        key: 'beyond-borders',
        bg: 'bg-blue',
        render: (bg) => <BeyondBordersSection bg={bg} projects={bb} />,
      });
    }
    // Regalos: Achievement Card (principal; se activa en una fase posterior) y stickers (secundario).
    list.push({
      key: 'achievement',
      bg: 'bg-purple',
      render: (bg) => <AchievementSlide bg={bg} region={region} content={content} />,
    });
    const names = stickerNames(content.team, region.shortCode);
    if (names.length) {
      list.push({
        key: 'stickers',
        bg: 'bg-green',
        render: (bg) => <StickersSlide bg={bg} names={names} />,
      });
    }
    list.push({ key: 'close', bg: 'bg-pink', render: (bg) => <ClosingSlide bg={bg} /> });
    return list;
  }, [bb, content, d, editorial, hidden.grammyAwardDetails, hidden.landingTotals, lang, region, t]);

  const finalBgs = fixConsecutiveBackgrounds(
    slides.map((s) => s.bg),
    slides.map((s) => !!s.cover),
  );

  useWrappedMotion(rootRef, true);

  return (
    <div className="bw" ref={rootRef} lang={lang}>
      <div id="bar" aria-hidden="true" />
      <main id="m">
        {slides.map((s, i) => (
          <Fragment key={s.key}>{s.render(finalBgs[i])}</Fragment>
        ))}
      </main>
      {/* Espacio para que el reproductor flotante no tape el final del contenido. */}
      <div className="bw-player-spacer" aria-hidden="true" />
    </div>
  );
}
