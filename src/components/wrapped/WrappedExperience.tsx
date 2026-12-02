import { Fragment, useMemo, useRef, type ReactNode } from 'react';
import type { CountEntry, RegionConfig, RegionContent, RegionId } from '../../types/region';
import type { PublicBeyondBordersProject, PublicRegionEditorial } from '../../types/editorial';
import { deriveWrapped, fixConsecutiveBackgrounds, fmt, type SlideBg } from '../../utils/wrapped';
import { beyondBordersFor, stickerNames } from '../../utils/editorial';
import { DICTIONARY, MONTHS } from '../../i18n/dictionary';
import { useI18n } from '../../i18n/useI18n';
import { StickersSlide } from './slides/StickersSlide';
import { useWrappedMotion } from '../../hooks/useWrappedMotion';
import { useWrappedAnalytics } from '../../hooks/useWrappedAnalytics';
import { CoverSlide } from './slides/CoverSlide';
import { HeatSlide, MonthsSlide, RallySlide, TasksSlide } from './slides/StatsSlides';
import { TeamSlide } from './slides/PeopleSlides';
import { GrammySlide, GreatestHitsSlide, TransversalSlide } from './slides/HighlightsSlides';
import { ClosingSlide, FiltrCartSlide, TotalsSlide } from './slides/ClosingSlides';
import { BeyondBordersSection } from '../campaigns/BeyondBordersSection';
import { AchievementSlide } from './slides/AchievementSlide';
import { CrossSellSlide } from '../campaigns/CrossSellSlide';
import { GlobalLaunchesSlide } from '../campaigns/GlobalLaunchesSlide';
import {
  LregCampaignsSlide,
  LregCollabSlide,
  LregRegionsSlide,
  LregSnapshotSlide,
} from './slides/LregSlides';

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
  const lreg = content.lreg;
  // LREG no tiene Beyond Borders: los proyectos de otras regiones son de las seis regiones.
  const bb = useMemo(
    () => (region.id === 'lreg' ? [] : beyondBordersFor(beyondBorders, region.id as RegionId)),
    [beyondBorders, region.id],
  );

  const slides = useMemo(() => {
    const cover: SlideSpec = {
      key: 'cover',
      bg: 'bg-pink',
      cover: true,
      render: (bg) => <CoverSlide region={region} bg={bg} />,
    };
    const tasks: SlideSpec = {
      key: 'tasks',
      bg: 'bg-green',
      render: (bg) => (
        <TasksSlide
          bg={bg}
          tasks={content.stats.tasks}
          lead={lreg ? t('lreg.tasksLead') : undefined}
        />
      ),
    };
    const rally: SlideSpec = {
      key: 'rally',
      bg: 'bg-purple',
      render: (bg) => (
        <RallySlide
          bg={bg}
          region={region}
          content={content}
          peakCommentsMonth={d.peakCommentsMonth}
          partnerLabel={lreg ? t('lreg.partner') : undefined}
        />
      ),
    };
    const heat: SlideSpec = {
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
    };
    const team: SlideSpec | null = content.teamAwards.length
      ? {
          key: 'team',
          bg: 'bg-white',
          render: (bg) => (
            <TeamSlide bg={bg} awards={content.teamAwards} starGif={content.starGif} />
          ),
        }
      : null;
    const months: SlideSpec = {
      key: 'months',
      bg: 'bg-blue',
      render: (bg) => <MonthsSlide bg={bg} content={content} peak={d.peakMonth} />,
    };
    const lg = content.latinGrammy;
    const grammy: SlideSpec | null =
      lg.winners.length || lg.presence.length
        ? {
            key: 'grammy',
            bg: 'bg-green',
            render: (bg) => (
              <GrammySlide bg={bg} latinGrammy={lg} hideDetails={hidden.grammyAwardDetails} />
            ),
          }
        : null;
    const hits: SlideSpec | null =
      !lreg && editorial.highlights.length
        ? {
            key: 'greatest-hits',
            bg: 'bg-blue',
            render: (bg) => <GreatestHitsSlide bg={bg} editorial={editorial} />,
          }
        : null;
    const blocks: SlideSpec[] = lreg
      ? []
      : editorial.blocks.map((block, i) => ({
          key: `block-${block.id}`,
          bg: i % 2 ? 'bg-green' : 'bg-purple',
          render: (bg) => <TransversalSlide bg={bg} block={block} />,
        }));
    const launches = content.globalLaunches;
    const globals: SlideSpec | null =
      launches && launches.artists.some((a) => a.image)
        ? {
            key: 'global-launches',
            bg: 'bg-blue',
            render: (bg) => (
              <GlobalLaunchesSlide
                bg={bg}
                regionId={lreg ? null : (region.id as RegionId)}
                launches={launches}
                lreg={lreg}
              />
            ),
          }
        : null;
    const totals: SlideSpec = {
      key: 'totals',
      bg: 'bg-white',
      render: (bg) => (
        <TotalsSlide
          bg={bg}
          kicker={lreg ? t('lreg.totalsKick') : t('totals.kick')}
          title={
            lreg
              ? t('lreg.totalsTitle')
              : t('totals.titleRegion', { label: t(`region.${region.id}.name`) })
          }
          lead={t('totals.lead', { n: fmt(content.stats.tasks) })}
          landings={hidden.landingTotals ? undefined : content.stats.landings}
          asanaTotal={content.stats.asanaTotal}
          artists={d.artists}
          types={content.activityTypes.map(([l, n]): CountEntry => {
            const base = content.activityLabels?.[l] ?? l;
            return [(DICTIONARY[lang] as Record<string, string>)[`act.${base}`] ?? base, n];
          })}
          platforms={content.platforms}
        />
      ),
    };
    const cart = content.filtrCart;
    const filtr: SlideSpec | null = cart
      ? { key: 'filtr', bg: 'bg-blue', render: (bg) => <FiltrCartSlide bg={bg} cart={cart} /> }
      : null;
    const beyond: SlideSpec | null = bb.length
      ? {
          key: 'beyond-borders',
          bg: 'bg-blue',
          render: (bg) => <BeyondBordersSection bg={bg} projects={bb} />,
        }
      : null;
    // Regalos: Achievement Card (principal) y stickers (secundario).
    const achievement: SlideSpec = {
      key: 'achievement',
      bg: 'bg-purple',
      render: (bg) => <AchievementSlide bg={bg} region={region} content={content} />,
    };
    const names = stickerNames(content.team, region.shortCode);
    const stickers: SlideSpec | null = names.length
      ? { key: 'stickers', bg: 'bg-green', render: (bg) => <StickersSlide bg={bg} names={names} /> }
      : null;
    const close: SlideSpec = {
      key: 'close',
      bg: 'bg-pink',
      render: (bg) => (
        <ClosingSlide
          bg={bg}
          body={lreg ? t('lreg.closeBody', { n: fmt(content.stats.tasks) }) : undefined}
        />
      ),
    };

    let list: (SlideSpec | null)[];
    if (lreg) {
      // Orden de Sam para LREG: de lo general a lo particular.
      list = [
        cover,
        tasks,
        {
          key: 'lreg-regions',
          bg: 'bg-white',
          render: (bg) => <LregRegionsSlide bg={bg} regions={lreg.regions} />,
        },
        {
          key: 'lreg-snapshot',
          bg: 'bg-blue',
          render: (bg) => <LregSnapshotSlide bg={bg} snapshot={lreg.snapshot} />,
        },
        totals,
        months,
        {
          key: 'lreg-campaigns',
          bg: 'bg-blue',
          render: (bg) => (
            <LregCampaignsSlide bg={bg} curated={editorial.highlights} campaigns={lreg.campaigns} />
          ),
        },
        globals,
        grammy,
        { key: 'lreg-collab', bg: 'bg-white', render: (bg) => <LregCollabSlide bg={bg} /> },
        rally,
        heat,
        achievement,
        stickers,
        close,
      ];
    } else {
      // Fase 03 + fase 08: portada → actividades → peloteo → calendario → equipo → mes por mes →
      // Latin Grammy → Our Greatest Hits → bloques → lanzamientos globales → totales → (CAC: carrito) →
      // Beyond Borders → regalos → cierre.
      list = [
        cover,
        tasks,
        rally,
        heat,
        team,
        months,
        grammy,
        hits,
        ...blocks,
        globals,
        totals,
        filtr,
        beyond,
        achievement,
        stickers,
        close,
        {
          key: 'cross-sell',
          bg: 'bg-blue',
          render: (bg) => <CrossSellSlide bg={bg} current={region.id as RegionId} />,
        },
      ];
    }
    return list.filter((x): x is SlideSpec => x !== null);
  }, [
    bb,
    content,
    d,
    editorial,
    hidden.grammyAwardDetails,
    hidden.landingTotals,
    lang,
    lreg,
    region,
    t,
  ]);

  const finalBgs = fixConsecutiveBackgrounds(
    slides.map((s) => s.bg),
    slides.map((s) => !!s.cover),
  );

  useWrappedMotion(rootRef, true);
  useWrappedAnalytics(
    rootRef,
    slides.map((x) => x.key),
  );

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
