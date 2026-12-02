import type { RegionConfig, RegionContent } from '../../../types/region';
import { DICTIONARY, MONTHS, WEEKDAYS } from '../../../i18n/dictionary';
import { useI18n } from '../../../i18n/useI18n';
import { fmt, type HeatCell, type SlideBg } from '../../../utils/wrapped';
import { SHARED_ASSETS } from '../../../data/assets';
import { Blob, StarShape } from '../../ui/Shapes';
import { HeatGrid } from '../../charts/HeatGrid';
import { MonthBars } from '../../charts/MonthBars';
import { CountUp } from '../CountUp';
import { Slide } from '../Slide';

export function TasksSlide({
  bg,
  tasks,
  lead,
}: {
  bg: SlideBg;
  tasks: number;
  /** Texto introductorio (LREG). */
  lead?: string;
}) {
  const { t } = useI18n();
  return (
    <Slide
      bg={bg}
      label={t('sec.tasks')}
      decor={
        <Blob style={{ width: 260, height: 260, background: '#DF1A90', right: -90, bottom: -60 }} />
      }
    >
      <div className="kick r">{t('tasks.kick')}</div>
      <h2 className="r">{t('tasks.we')}</h2>
      <CountUp value={tasks} />
      <h2 className="r">{t('tasks.unit')}</h2>
      {lead && (
        <p className="r" style={{ fontWeight: 700, marginTop: 14 }}>
          {lead}
        </p>
      )}
    </Slide>
  );
}

interface RallySlideProps {
  bg: SlideBg;
  region: RegionConfig;
  content: RegionContent;
  peakCommentsMonth: number;
  /** Sustituye a la etiqueta de la contraparte (LREG: «Equipos de las regiones»). */
  partnerLabel?: string;
}

export function RallySlide({
  bg,
  region,
  content,
  peakCommentsMonth,
  partnerLabel,
}: RallySlideProps) {
  const { t, lang } = useI18n();
  const c = content.stats.comments;
  const total = c.partner + c.beyonder;
  return (
    <Slide
      bg={bg}
      label={t('sec.rally')}
      decor={
        <StarShape style={{ width: 90, height: 90, right: 20, top: 30, background: '#AAE800' }} />
      }
    >
      <div className="kick r">{t('rally.kick')}</div>
      <h2 className="r">{t('rally.title', { n: fmt(total) })}</h2>
      <img
        className="gif r"
        alt=""
        src={SHARED_ASSETS.pingPongGif}
        style={{ width: 'min(70vw,260px)' }}
        loading="lazy"
        decoding="async"
      />
      <div className="pbub r">
        <div>
          <b>{partnerLabel ?? region.partnerLabel}</b> · {fmt(c.partner)}{' '}
          {lang === 'en' ? 'messages' : 'mensajes'}
        </div>
        <div>
          <b>Beyonder</b> · {fmt(c.beyonder)} {lang === 'en' ? 'messages' : 'mensajes'}
        </div>
        <div className="pm">
          {t('rally.peak', { month: MONTHS[lang].lower[peakCommentsMonth] })}
          {content.publicHidden?.peakCommentsCount
            ? '.'
            : t('rally.peakN', { n: fmt(c.byMonth[peakCommentsMonth]) })}
        </div>
      </div>
    </Slide>
  );
}

interface HeatSlideProps {
  bg: SlideBg;
  rows: { label: string; cells: HeatCell[] }[];
  hottest: { weekday: number; day: number; month: number; count: number } | null;
  projects?: string[];
}

export function HeatSlide({ bg, rows, hottest, projects }: HeatSlideProps) {
  const { t, lang } = useI18n();
  const day = hottest
    ? t('heat.dayFmt', {
        weekday: WEEKDAYS[lang][hottest.weekday],
        d: hottest.day,
        month: MONTHS[lang].lower[hottest.month],
      })
    : '';
  return (
    <Slide bg={bg} label={t('sec.heat')}>
      <div className="kick r">{t('heat.kick')}</div>
      <h2 className="r">{t('heat.title')}</h2>
      <HeatGrid rows={rows} />
      {hottest && (
        <p className="r">
          {t('heat.day', { day: '\u0001', n: hottest.count })
            .split('\u0001')
            .flatMap((part, i) => (i === 0 ? [part] : [<b key="d">{day}</b>, part]))}
        </p>
      )}
      {hottest && projects && projects.length > 0 && (
        <div className="r hd-pj">
          <span className="sm">{t('heat.projects')}</span>
          <ul>
            {projects.map((p) => (
              <li key={p}>{(DICTIONARY[lang] as Record<string, string>)[`proj.${p}`] ?? p}</li>
            ))}
          </ul>
        </div>
      )}
    </Slide>
  );
}

export function MonthsSlide({
  bg,
  content,
  peak,
}: {
  bg: SlideBg;
  content: RegionContent;
  peak: number;
}) {
  const { t, lang } = useI18n();
  const values = content.stats.tasksByMonth;
  return (
    <Slide bg={bg} label={t('sec.months')}>
      <div className="kick r">{t('months.kick')}</div>
      <h2 className="r">{t('months.title', { month: MONTHS[lang].title[peak] })}</h2>
      <MonthBars values={values} labels={MONTHS[lang].short} peak={peak} />
      <div className="r">
        <img
          className="gif"
          alt=""
          src={SHARED_ASSETS.catTypingGif}
          loading="lazy"
          decoding="async"
        />
      </div>
      <p className="r">{t('months.text', { n: Math.max(...values) })}</p>
    </Slide>
  );
}
