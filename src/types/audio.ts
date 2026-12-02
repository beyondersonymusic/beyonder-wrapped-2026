/** Canción asignada a una región. Solo existe una pista por Wrapped. */
export interface RegionAudio {
  artist: string;
  title: string;
  /** Ruta pública normalizada, p. ej. /assets/audio/chile.mp3 (nunca importada en el bundle). */
  src: string;
  /** Portada local. Si falta o falla su carga, el reproductor usa una portada abstracta con los colores de la región. */
  cover?: string;
  /** Enlace a la canción en Spotify (se abre en una pestaña nueva; no sustituye al reproductor local). */
  spotifyUrl: string;
  /** Volumen inicial (0–1) cuando el usuario no tiene una preferencia guardada. */
  defaultVolume: number;
  loop: boolean;
}

export type PlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export interface AudioState {
  /** Región dueña de la pista cargada (null en el hub). */
  regionId: string | null;
  track: RegionAudio | null;
  status: PlaybackStatus;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  /** Código de error; el mensaje se traduce en la interfaz. */
  error: 'blocked' | 'play' | 'load' | null;
  /** true cuando el usuario ya interactuó con la experiencia actual (gesto de inicio). */
  hasInteracted: boolean;
}

export interface AudioControls {
  /** Prepara la pista de una región sin descargarla (preload="none"). Detiene cualquier otra pista. */
  loadTrack: (regionId: string, track: RegionAudio) => void;
  /** Debe llamarse de forma síncrona dentro de un gesto del usuario (click/tap). */
  startFromGesture: () => void;
  /** Marca la interacción inicial sin reproducir ("Continuar sin música"). */
  markInteracted: () => void;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  setVolume: (value: number) => void;
  toggleMute: () => void;
  seek: (seconds: number) => void;
  restart: () => void;
  /** Detiene y libera la pista activa (con fade-out opcional). */
  unload: (options?: { fade?: boolean }) => void;
}
