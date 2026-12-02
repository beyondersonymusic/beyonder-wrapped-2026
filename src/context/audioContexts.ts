import { createContext } from 'react';
import type { AudioControls, AudioState } from '../types/audio';

export const AudioStateContext = createContext<AudioState | null>(null);
export const AudioControlsContext = createContext<AudioControls | null>(null);
