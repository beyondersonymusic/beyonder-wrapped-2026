import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { AudioControls, AudioState, RegionAudio } from '../types/audio';
import { AudioControlsContext, AudioStateContext } from './audioContexts';

/**
 * Reproductor global: un único HTMLAudioElement controlado desde React.
 *
 * Reglas:
 * - preload="none": asignar una pista no la descarga; la red solo se usa tras el gesto del usuario.
 * - startFromGesture() llama a audio.play() de forma síncrona dentro del click (activación de usuario).
 * - Nunca hay dos pistas: loadTrack() detiene y libera la anterior antes de asignar la nueva.
 * - Fade-in al empezar/reanudar, fade-out al pausar y al salir del Wrapped (cancelables).
 * - Se recuerdan volumen y silencio en localStorage; nunca se guarda una orden de autoplay.
 * - En iOS el volumen es de solo lectura: los fades no tienen efecto audible (limitación conocida).
 */

const STORAGE_VOLUME = 'bw26:audio:volume';
const STORAGE_MUTED = 'bw26:audio:muted';
const FADE_IN_MS = 600;
const FADE_RESUME_MS = 250;
const FADE_PAUSE_MS = 160;
const FADE_OUT_MS = 450;

function readNumber(key: string): number | null {
  try {
    const v = localStorage.getItem(key);
    if (v == null) return null;
    const n = Number(v);
    return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : null;
  } catch {
    return null;
  }
}
function readBool(key: string): boolean {
  try {
    return localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}
function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* almacenamiento no disponible (modo privado): se ignora */
  }
}

const storedVolume = () => readNumber(STORAGE_VOLUME);

const INITIAL: AudioState = {
  regionId: null,
  track: null,
  status: 'idle',
  currentTime: 0,
  duration: 0,
  volume: storedVolume() ?? 0.35,
  muted: readBool(STORAGE_MUTED),
  error: null,
  hasInteracted: false,
};

export function AudioProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [state, setState] = useState<AudioState>(INITIAL);

  const volumeRef = useRef(INITIAL.volume);
  const gainRef = useRef(1);
  const trackRef = useRef<{ regionId: string; track: RegionAudio } | null>(null);
  const fadeRef = useRef<{ raf: number; timeout: number } | null>(null);
  const pausingRef = useRef(false);
  /** Token de operación: invalida fades/promesas de una pista anterior. */
  const opRef = useRef(0);

  const patch = useCallback((p: Partial<AudioState>) => setState((s) => ({ ...s, ...p })), []);

  const applyVolume = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    a.volume = Math.min(1, Math.max(0, volumeRef.current * gainRef.current));
  }, []);

  const cancelFade = useCallback(() => {
    if (fadeRef.current) {
      cancelAnimationFrame(fadeRef.current.raf);
      clearTimeout(fadeRef.current.timeout);
      fadeRef.current = null;
    }
  }, []);

  /** Rampa del multiplicador de ganancia; el timeout garantiza el final aunque rAF esté pausado. */
  const fadeTo = useCallback(
    (target: number, ms: number, done?: () => void) => {
      cancelFade();
      const from = gainRef.current;
      const start = performance.now();
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        cancelFade();
        gainRef.current = target;
        applyVolume();
        done?.();
      };
      const step = (now: number) => {
        const k = Math.min(1, (now - start) / ms);
        gainRef.current = from + (target - from) * k;
        applyVolume();
        if (k < 1)
          fadeRef.current = { raf: requestAnimationFrame(step), timeout: fadeRef.current!.timeout };
        else finish();
      };
      fadeRef.current = {
        raf: requestAnimationFrame(step),
        timeout: window.setTimeout(finish, ms + 80),
      };
    },
    [applyVolume, cancelFade],
  );

  const release = useCallback(() => {
    const a = audioRef.current;
    cancelFade();
    trackRef.current = null;
    if (a) {
      a.pause();
      a.removeAttribute('src');
      a.load();
    }
    gainRef.current = 1;
    applyVolume();
    patch({
      regionId: null,
      track: null,
      status: 'idle',
      currentTime: 0,
      duration: 0,
      error: null,
      hasInteracted: false,
    });
  }, [applyVolume, cancelFade, patch]);

  const handlePlayError = useCallback(
    (err: unknown, op: number) => {
      if (op !== opRef.current) return;
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'AbortError') return; // la pista cambió mientras cargaba
      patch({
        status: name === 'NotAllowedError' ? 'paused' : 'error',
        error: name === 'NotAllowedError' ? 'blocked' : 'play',
      });
    },
    [patch],
  );

  const playInternal = useCallback(
    (fadeMs: number) => {
      const a = audioRef.current;
      if (!a || !trackRef.current) return;
      const op = opRef.current;
      cancelFade();
      gainRef.current = 0;
      applyVolume();
      patch({ status: 'loading', error: null });
      let p: Promise<void> | undefined;
      try {
        p = a.play();
      } catch (err) {
        handlePlayError(err, op);
        return;
      }
      p?.then(() => {
        if (op === opRef.current) fadeTo(1, fadeMs);
      }).catch((err) => handlePlayError(err, op));
    },
    [applyVolume, cancelFade, fadeTo, handlePlayError, patch],
  );

  const controls = useMemo<AudioControls>(() => {
    const play = () => {
      pausingRef.current = false;
      patch({ hasInteracted: true });
      playInternal(FADE_RESUME_MS);
    };
    const pause = () => {
      const a = audioRef.current;
      if (!a || a.paused) return;
      const op = opRef.current;
      pausingRef.current = true;
      fadeTo(0, FADE_PAUSE_MS, () => {
        if (op === opRef.current && pausingRef.current) a.pause();
        pausingRef.current = false;
      });
    };
    return {
      loadTrack(regionId, track) {
        const a = audioRef.current;
        if (!a) return;
        const cur = trackRef.current;
        // Misma pista ya preparada (p. ej. doble montaje de StrictMode): solo cancelar un fade-out pendiente.
        if (cur && cur.regionId === regionId && cur.track.src === track.src) {
          opRef.current++;
          cancelFade();
          if (!a.paused) {
            gainRef.current = 1;
            applyVolume();
          }
          return;
        }
        opRef.current++;
        cancelFade();
        pausingRef.current = false;
        a.pause();
        a.preload = 'none';
        a.loop = track.loop;
        a.src = track.src; // con preload="none" no se descarga hasta play()
        trackRef.current = { regionId, track };
        gainRef.current = 1;
        if (storedVolume() == null) volumeRef.current = track.defaultVolume;
        applyVolume();
        patch({
          regionId,
          track,
          status: 'idle',
          currentTime: 0,
          duration: 0,
          error: null,
          hasInteracted: false,
          volume: volumeRef.current,
        });
      },
      startFromGesture() {
        const a = audioRef.current;
        if (!a || !trackRef.current) return;
        // "Comenzar mi Wrapped" es un consentimiento explícito: se reactiva el sonido.
        a.muted = false;
        write(STORAGE_MUTED, '0');
        pausingRef.current = false;
        patch({ hasInteracted: true, muted: false });
        playInternal(FADE_IN_MS);
      },
      markInteracted() {
        patch({ hasInteracted: true });
      },
      play,
      pause,
      toggle() {
        const a = audioRef.current;
        if (!a) return;
        if (a.paused || pausingRef.current) play();
        else pause();
      },
      setVolume(value) {
        const a = audioRef.current;
        const v = Math.min(1, Math.max(0, value));
        volumeRef.current = v;
        write(STORAGE_VOLUME, String(v));
        applyVolume();
        if (a && v > 0 && a.muted) {
          a.muted = false;
          write(STORAGE_MUTED, '0');
          patch({ volume: v, muted: false });
        } else patch({ volume: v });
      },
      toggleMute() {
        const a = audioRef.current;
        if (!a) return;
        a.muted = !a.muted;
        write(STORAGE_MUTED, a.muted ? '1' : '0');
        patch({ muted: a.muted });
      },
      seek(seconds) {
        const a = audioRef.current;
        if (!a || !trackRef.current) return;
        const d = Number.isFinite(a.duration) ? a.duration : 0;
        const t = Math.max(0, d ? Math.min(d, seconds) : seconds);
        a.currentTime = t;
        patch({ currentTime: t });
      },
      restart() {
        const a = audioRef.current;
        if (!a || !trackRef.current) return;
        a.currentTime = 0;
        patch({ currentTime: 0 });
        if (a.paused || pausingRef.current) play();
      },
      unload(options) {
        const a = audioRef.current;
        if (!a || !trackRef.current) return;
        const op = ++opRef.current;
        pausingRef.current = false;
        if (options?.fade && !a.paused) {
          fadeTo(0, FADE_OUT_MS, () => {
            if (op === opRef.current) release();
          });
        } else release();
      },
    };
  }, [applyVolume, cancelFade, fadeTo, patch, playInternal, release]);

  // Aplicar el estado de silencio guardado al elemento.
  useEffect(() => {
    const a = audioRef.current;
    if (a) {
      a.muted = INITIAL.muted;
      applyVolume();
    }
    return () => cancelFade();
  }, [applyVolume, cancelFade]);

  const hasTrack = () => trackRef.current !== null;

  return (
    <AudioControlsContext.Provider value={controls}>
      <AudioStateContext.Provider value={state}>
        {children}
        <audio
          ref={audioRef}
          preload="none"
          aria-hidden="true"
          onPlaying={() => hasTrack() && patch({ status: 'playing', error: null })}
          onPause={() => hasTrack() && patch({ status: 'paused' })}
          onWaiting={() => hasTrack() && patch({ status: 'loading' })}
          onTimeUpdate={(e) => hasTrack() && patch({ currentTime: e.currentTarget.currentTime })}
          onDurationChange={(e) =>
            hasTrack() &&
            patch({
              duration: Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0,
            })
          }
          onError={() => hasTrack() && patch({ status: 'error', error: 'load' })}
        />
      </AudioStateContext.Provider>
    </AudioControlsContext.Provider>
  );
}
