import { useState } from 'react';
import { Music2 } from 'lucide-react';
import type { RegionTheme } from '../../types/region';
import type { RegionAudio } from '../../types/audio';
import { useI18n } from '../../i18n/useI18n';

interface AlbumCoverProps {
  track: RegionAudio;
  theme: RegionTheme;
  size: number;
}

/**
 * Portada de la canción (recurso local en public/assets). La representación abstracta con los
 * colores de la región solo se usa si falta la portada o si su carga falla.
 */
export function AlbumCover({ track, theme, size }: AlbumCoverProps) {
  const { t } = useI18n();
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = !track.cover || failedSrc === track.cover;

  if (!failed) {
    return (
      <img
        src={track.cover}
        alt={t('player.coverAlt', { title: track.title })}
        width={size}
        height={size}
        decoding="async"
        onError={() => setFailedSrc(track.cover ?? null)}
        className="shrink-0 rounded-xl object-cover"
        style={{ width: size, height: size }}
      />
    );
  }

  const dark = theme.surface === '#080816';
  return (
    <span
      role="img"
      aria-label={t('player.coverFallback', { title: track.title })}
      data-cover-fallback=""
      className="relative grid shrink-0 place-items-center overflow-hidden rounded-xl"
      style={{ width: size, height: size, background: dark ? '#1b1b3a' : theme.surface }}
    >
      <span
        className="vinyl-disc absolute"
        style={{ width: size * 1.1, height: size * 1.1, left: size * 0.35, top: -size * 0.05 }}
        aria-hidden="true"
      />
      <span
        className="shape-star absolute"
        style={{
          width: size * 0.5,
          height: size * 0.5,
          left: -size * 0.08,
          bottom: -size * 0.06,
          background: theme.accent,
        }}
        aria-hidden="true"
      />
      <Music2
        size={size * 0.38}
        className="relative"
        style={{ color: dark ? '#F6F6F6' : theme.ink }}
        aria-hidden="true"
      />
    </span>
  );
}
