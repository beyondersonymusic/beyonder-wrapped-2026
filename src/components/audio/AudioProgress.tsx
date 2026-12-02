import type { CSSProperties } from 'react';
import { useI18n } from '../../i18n/useI18n';
import { formatTime } from '../../utils/time';

interface AudioProgressProps {
  currentTime: number;
  duration: number;
  accent: string;
  onSeek: (seconds: number) => void;
  showTimes?: boolean;
}

/** Barra de progreso navegable con ratón, tacto y teclado (input range nativo). */
export function AudioProgress({
  currentTime,
  duration,
  accent,
  onSeek,
  showTimes = true,
}: AudioProgressProps) {
  const { t } = useI18n();
  const pct = duration ? Math.min(100, (currentTime / duration) * 100) : 0;
  return (
    <div className="flex items-center gap-2.5">
      {showTimes && (
        <span className="w-9 text-right text-[11px] tabular-nums text-paper/70">
          {formatTime(currentTime)}
        </span>
      )}
      <input
        type="range"
        className="range"
        min={0}
        max={duration || 0}
        step={0.1}
        value={Math.min(currentTime, duration || 0)}
        disabled={!duration}
        onChange={(e) => onSeek(Number(e.currentTarget.value))}
        aria-label={t('player.position')}
        aria-valuetext={t('player.positionText', {
          cur: formatTime(currentTime),
          dur: formatTime(duration),
        })}
        style={{ '--fill': `${pct}%`, '--accent': accent } as CSSProperties}
      />
      {showTimes && (
        <span className="w-9 text-[11px] tabular-nums text-paper/70">{formatTime(duration)}</span>
      )}
    </div>
  );
}
