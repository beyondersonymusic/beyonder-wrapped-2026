import { track as trackEvent } from '../../lib/analytics';
import { useEffect, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown, ChevronUp, Minimize2, RotateCcw } from 'lucide-react';
import type { RegionConfig } from '../../types/region';
import { useAudioControls, useAudioState } from '../../hooks/useAudio';
import { useI18n } from '../../i18n/useI18n';
import { AlbumCover } from './AlbumCover';
import { AudioProgress } from './AudioProgress';
import { AudioVisualizer } from './AudioVisualizer';
import {
  ICON_BTN_CLASS,
  MuteButton,
  PlayButton,
  SpotifyLink,
  VolumeControl,
} from './AudioControls';

const MINIMIZED_KEY = 'bw26:player:minimized';

/**
 * Reproductor flotante de la región activa.
 * - Escritorio (≥1024 px): tarjeta abajo a la derecha (320 px, 16 px del borde) con volumen y
 *   enlace a Spotify siempre visibles.
 * - Mobile/tablet: barra inferior compacta (8 px + safe area de iOS); el panel expandible reúne
 *   volumen, Spotify, reinicio y minimizar.
 * - Minimizable a un disco flotante (sin enlace a Spotify por espacio).
 */
export function AudioPlayer({ region }: { region: RegionConfig }) {
  const { t } = useI18n();
  const state = useAudioState();
  const controls = useAudioControls();
  const reduce = useReducedMotion();
  const [expanded, setExpanded] = useState(false);
  const [minimized, setMinimizedState] = useState(() => {
    try {
      return sessionStorage.getItem(MINIMIZED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const setMinimized = (v: boolean) => {
    setMinimizedState(v);
    setExpanded(false);
    try {
      sessionStorage.setItem(MINIMIZED_KEY, v ? '1' : '0');
    } catch {
      /* sin almacenamiento */
    }
  };

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setExpanded(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded]);

  const track = state.track;
  const toggle = () => {
    // Solo pulsaciones manuales del reproductor (no el arranque desde el gesto de inicio ni los fades).
    trackEvent(state.status === 'playing' ? 'music_pause' : 'music_play', {
      track_name: state.track?.title,
    });
    controls.toggle();
  };
  if (!track || state.regionId !== region.id) return null;

  const { accent, accentInk } = region.theme;
  const playing = state.status === 'playing';
  const vars = { '--accent': accent } as CSSProperties;
  const motionProps = reduce
    ? {}
    : {
        initial: { opacity: 0, y: 24, scale: 0.96 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: 24, scale: 0.96 },
        transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
      };

  const spotify = track.spotifyUrl ? (
    <SpotifyLink url={track.spotifyUrl} title={track.title} artist={track.artist} accent={accent} />
  ) : null;
  const minimizeButton = (className = '') => (
    <button
      type="button"
      className={`${ICON_BTN_CLASS} ${className}`}
      onClick={() => setMinimized(true)}
      aria-label={t('player.minimize')}
    >
      <Minimize2 size={18} aria-hidden="true" />
    </button>
  );

  return (
    <AnimatePresence mode="wait">
      {minimized ? (
        <motion.button
          key="mini"
          type="button"
          {...motionProps}
          onClick={() => setMinimized(false)}
          className="fixed right-[max(12px,env(safe-area-inset-right,0px))] bottom-[calc(8px+env(safe-area-inset-bottom,0px))] z-50 flex h-14 items-center gap-2 rounded-full bg-ink/85 py-1.5 pr-4 pl-1.5 text-paper shadow-[0_12px_32px_rgba(0,0,0,.45)] ring-1 ring-paper/15 backdrop-blur-xl lg:right-4 lg:bottom-4"
          aria-label={
            t('player.show', { title: track.title, artist: track.artist }) +
            (playing ? t('player.playing') : '')
          }
        >
          <AlbumCover track={track} theme={region.theme} size={44} />
          <AudioVisualizer active={playing} color={accent} />
        </motion.button>
      ) : (
        <motion.section
          key="full"
          {...motionProps}
          role="region"
          aria-label={t('player.region')}
          style={vars}
          className="fixed inset-x-2 bottom-[calc(8px+env(safe-area-inset-bottom,0px))] z-50 mx-auto max-w-xl rounded-[22px] bg-ink/85 p-2.5 text-paper shadow-[0_16px_40px_rgba(0,0,0,.5)] ring-1 ring-paper/15 backdrop-blur-xl lg:inset-x-auto lg:right-4 lg:bottom-4 lg:w-[320px] lg:max-w-none lg:rounded-[26px] lg:p-3.5"
        >
          {/* Mobile/tablet: panel expandible */}
          {expanded && (
            <div className="mb-2 border-b border-paper/10 pb-2 lg:hidden" id="player-extra">
              <VolumeControl
                volume={state.volume}
                muted={state.muted}
                accent={accent}
                onChange={controls.setVolume}
                onToggleMute={controls.toggleMute}
              />
              <div className="mt-1 flex items-center gap-1">
                {spotify}
                <span className="flex-1" />
                <button
                  type="button"
                  className={ICON_BTN_CLASS}
                  onClick={controls.restart}
                  aria-label={t('player.restart')}
                >
                  <RotateCcw size={18} aria-hidden="true" />
                </button>
                {minimizeButton()}
              </div>
            </div>
          )}

          <div className="flex items-center gap-2.5">
            <AlbumCover track={track} theme={region.theme} size={44} />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 truncate text-sm leading-tight font-semibold">
                <span className="truncate">{track.title}</span>
                <AudioVisualizer active={playing} color={accent} className="h-3 shrink-0" />
              </p>
              <p className="truncate text-xs leading-tight text-paper/70" aria-live="polite">
                {state.error ? t(`player.err.${state.error}`) : track.artist}
              </p>
            </div>
            {/* Mobile/tablet: controles en la misma fila */}
            <div className="flex items-center gap-2.5 lg:hidden">
              <PlayButton
                status={state.status}
                accent={accent}
                accentInk={accentInk}
                onToggle={toggle}
              />
              <MuteButton
                muted={state.muted}
                volume={state.volume}
                onToggle={controls.toggleMute}
              />
              <button
                type="button"
                className={ICON_BTN_CLASS}
                onClick={() => setExpanded((v) => !v)}
                aria-expanded={expanded}
                aria-controls="player-extra"
                aria-label={expanded ? t('player.moreHide') : t('player.more')}
              >
                {expanded ? (
                  <ChevronDown size={20} aria-hidden="true" />
                ) : (
                  <ChevronUp size={20} aria-hidden="true" />
                )}
              </button>
            </div>
            {/* Escritorio: minimizar en la cabecera */}
            {minimizeButton('hidden lg:grid')}
          </div>

          <div className="mt-1 px-1">
            <AudioProgress
              currentTime={state.currentTime}
              duration={state.duration}
              accent={accent}
              onSeek={controls.seek}
            />
          </div>

          {/* Escritorio: controles, volumen y Spotify siempre visibles */}
          <div className="hidden lg:block">
            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                className={ICON_BTN_CLASS}
                onClick={controls.restart}
                aria-label={t('player.restart')}
              >
                <RotateCcw size={18} aria-hidden="true" />
              </button>
              <PlayButton
                status={state.status}
                accent={accent}
                accentInk={accentInk}
                onToggle={toggle}
              />
              <span className="h-11 w-11" aria-hidden="true" />
            </div>
            <VolumeControl
              volume={state.volume}
              muted={state.muted}
              accent={accent}
              onChange={controls.setVolume}
              onToggleMute={controls.toggleMute}
              withMuteButton
            />
            <div className="mt-1 flex justify-center">{spotify}</div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
