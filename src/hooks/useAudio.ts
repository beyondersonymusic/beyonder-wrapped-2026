import { useContext } from 'react';
import { AudioControlsContext, AudioStateContext } from '../context/audioContexts';

/** Estado de reproducción (se actualiza varias veces por segundo: úsalo solo en el reproductor). */
export function useAudioState() {
  const ctx = useContext(AudioStateContext);
  if (!ctx) throw new Error('useAudioState debe usarse dentro de <AudioProvider>');
  return ctx;
}

/** Controles estables (no provocan re-renders). */
export function useAudioControls() {
  const ctx = useContext(AudioControlsContext);
  if (!ctx) throw new Error('useAudioControls debe usarse dentro de <AudioProvider>');
  return ctx;
}
