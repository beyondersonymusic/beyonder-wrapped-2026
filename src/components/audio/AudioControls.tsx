import type { CSSProperties } from 'react';
import { ExternalLink, Loader2, Pause, Play, Volume1, Volume2, VolumeX } from 'lucide-react';
import type { PlaybackStatus } from '../../types/audio';
import { useI18n } from '../../i18n/useI18n';

export const ICON_BTN_CLASS =
  'grid h-11 w-11 shrink-0 place-items-center rounded-full text-paper transition hover:bg-paper/10 active:scale-95';

interface PlayButtonProps {
  status: PlaybackStatus;
  accent: string;
  accentInk: string;
  onToggle: () => void;
}

export function PlayButton({ status, accent, accentInk, onToggle }: PlayButtonProps) {
  const { t } = useI18n();
  const playing = status === 'playing';
  const loading = status === 'loading';
  return (
    <button
      type="button"
      onClick={onToggle}
      className="grid h-11 w-11 shrink-0 place-items-center rounded-full transition hover:scale-105 active:scale-95"
      style={{ background: accent, color: accentInk }}
      aria-label={playing || loading ? t('player.pause') : t('player.play')}
    >
      {loading ? (
        <Loader2 size={20} className="animate-spin" aria-hidden="true" />
      ) : playing ? (
        <Pause size={20} fill="currentColor" aria-hidden="true" />
      ) : (
        <Play size={20} fill="currentColor" className="translate-x-[1px]" aria-hidden="true" />
      )}
    </button>
  );
}

/** Icono según nivel: silencio, bajo o alto. */
function VolumeIcon({ muted, volume, size }: { muted: boolean; volume: number; size: number }) {
  if (muted || volume === 0) return <VolumeX size={size} aria-hidden="true" />;
  if (volume < 0.5) return <Volume1 size={size} aria-hidden="true" />;
  return <Volume2 size={size} aria-hidden="true" />;
}

interface MuteButtonProps {
  muted: boolean;
  volume?: number;
  onToggle: () => void;
}

export function MuteButton({ muted, volume = 1, onToggle }: MuteButtonProps) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={onToggle}
      className={ICON_BTN_CLASS}
      aria-label={muted ? t('player.unmute') : t('player.mute')}
      aria-pressed={muted}
    >
      <VolumeIcon muted={muted} volume={volume} size={20} />
    </button>
  );
}

interface VolumeControlProps {
  volume: number;
  muted: boolean;
  accent: string;
  onChange: (value: number) => void;
  onToggleMute: () => void;
  /** Incluir el botón de silencio (en mobile ya está en la fila principal). */
  withMuteButton?: boolean;
}

/**
 * Barra horizontal de volumen 0–100 % con indicador. Controla el único <audio> vía AudioContext.
 * Silenciar no cambia el volumen guardado: al reactivar se recupera el último valor elegido.
 * En iOS Safari el volumen lo gestiona el sistema (solo funciona el silencio).
 */
export function VolumeControl({
  volume,
  muted,
  accent,
  onChange,
  onToggleMute,
  withMuteButton = false,
}: VolumeControlProps) {
  const { t } = useI18n();
  const effective = muted ? 0 : volume;
  const pct = Math.round(effective * 100);
  return (
    <div className="flex items-center gap-1" data-volume-control="">
      {withMuteButton ? (
        <MuteButton muted={muted} volume={volume} onToggle={onToggleMute} />
      ) : (
        <span className="grid h-11 w-8 shrink-0 place-items-center text-paper/70">
          <VolumeIcon muted={muted} volume={volume} size={18} />
        </span>
      )}
      <input
        type="range"
        className="range mx-1"
        min={0}
        max={1}
        step={0.01}
        value={effective}
        onChange={(e) => onChange(Number(e.currentTarget.value))}
        aria-label={t('player.volume')}
        aria-valuetext={muted ? t('player.silenced') : `${pct}%`}
        style={{ '--fill': `${pct}%`, '--accent': accent } as CSSProperties}
      />
      <span
        className="w-11 shrink-0 text-right text-[11px] font-semibold tabular-nums text-paper/75"
        aria-hidden="true"
      >
        {muted ? t('player.muteShort') : `${pct}%`}
      </span>
    </div>
  );
}

interface SpotifyLinkProps {
  url: string;
  title: string;
  artist: string;
  accent: string;
}

/** Enlace discreto a la canción en Spotify. No toca el reproductor local (sin iframes ni SDK). */
export function SpotifyLink({ url, title, artist, accent }: SpotifyLinkProps) {
  const { t } = useI18n();
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('spotify.aria', { title, artist })}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-paper/80 ring-1 ring-paper/15 transition hover:bg-paper/10 hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2"
      style={{ outlineColor: accent }}
    >
      {t('spotify.link')}
      <ExternalLink size={14} aria-hidden="true" />
    </a>
  );
}
