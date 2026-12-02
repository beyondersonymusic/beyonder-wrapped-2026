import { useEffect, useMemo, useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import type { RegionConfig, RegionContent } from '../../../types/region';
import { useI18n } from '../../../i18n/useI18n';
import { track } from '../../../lib/analytics';
import { fmt, type SlideBg } from '../../../utils/wrapped';
import { ACHIEVEMENTS, METRIC_LABEL, metricValue } from '../../../data/achievements';
import { StarShape } from '../../ui/Shapes';
import { Slide } from '../Slide';
import {
  canvasToPng,
  renderAchievementCard,
  saveCard,
  type CardFormat,
  type CardInput,
} from '../achievement/renderAchievementCard';

/**
 * Regalo principal: Regional Achievement Card. Preview del formato post y descarga PNG en
 * 1080×1350 (reconocimiento) y 1080×1920 (Stories), en el idioma activo. Todo se genera en el navegador.
 */
export function AchievementSlide({
  bg,
  region,
  content,
}: {
  bg: SlideBg;
  region: RegionConfig;
  content: RegionContent;
}) {
  const { t, lang } = useI18n();
  const cfg = ACHIEVEMENTS[region.id];
  const regionName = t(`region.${region.id}.name`);
  const input = useMemo<CardInput>(
    () => ({
      regionName,
      logoSrc: region.logo.src,
      logoWide: region.logo.wide,
      title: cfg.title[lang],
      achievements: cfg.achievements.map((a) => a[lang]),
      metrics: cfg.metrics.map((m) => ({
        value: fmt(metricValue(m, content)),
        label: t(METRIC_LABEL[m]),
      })),
      labels: { heading: t('ach.heading'), closing: t('closing.thanks') },
    }),
    [cfg, content, lang, region, regionName, t],
  );
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState<CardFormat | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let url: string | null = null;
    let alive = true;
    renderAchievementCard(input, 'post')
      .then(canvasToPng)
      .then((b) => {
        if (!alive) return;
        url = URL.createObjectURL(b);
        setPreview(url);
        setError(null);
      })
      .catch(() => alive && setError(t('ach.previewError')));
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [input, t]);

  const download = async (format: CardFormat) => {
    setBusy(format);
    setError(null);
    try {
      const blob = await canvasToPng(await renderAchievementCard(input, format));
      const slug = region.path === '5020' ? '5020-records' : region.path;
      const kind = format === 'post' ? t('ach.fileA') : t('ach.fileB');
      await saveCard(blob, `beyonder-wrapped-2026-${slug}-${kind}.png`);
      track('achievement_download', {
        download_type: format === 'post' ? 'achievement_post' : 'achievement_story',
      });
    } catch {
      setError(t('ach.error'));
    } finally {
      setBusy(null);
    }
  };

  const alt = t('ach.alt', {
    region: regionName,
    text: [
      input.title,
      ...input.metrics.map((m) => `${m.value} ${m.label}`),
      ...input.achievements,
    ].join('. '),
  });

  return (
    <Slide
      bg={bg}
      className="ach"
      label={t('sec.achievement')}
      decor={
        <StarShape
          style={{ width: 110, height: 110, right: -28, top: 30, background: '#AAE800' }}
        />
      }
    >
      <div className="kick r">{t('ach.kick')}</div>
      <h2 className="r">{t('ach.title')}</h2>
      <p className="r">{t('ach.lead', { region: regionName })}</p>
      <div className="ach-prev r">
        {preview ? (
          <img src={preview} width={1080} height={1350} alt={alt} />
        ) : (
          <div className="ach-load" role="status">
            {error ?? t('ach.loading')}
          </div>
        )}
      </div>
      <div className="ach-btns r">
        <button type="button" onClick={() => download('post')} disabled={!!busy}>
          <Download size={18} aria-hidden="true" />
          {busy === 'post' ? t('ach.busy') : t('ach.download')}
        </button>
        <button type="button" className="alt" onClick={() => download('story')} disabled={!!busy}>
          <Smartphone size={18} aria-hidden="true" />
          {busy === 'story' ? t('ach.busy') : t('ach.stories')}
        </button>
      </div>
      {error && preview && (
        <p className="sm" role="alert">
          {error}
        </p>
      )}
    </Slide>
  );
}
