import { BackToHub } from './BackToHub';
import { LanguageSwitch } from './LanguageSwitch';

/** Controles fijos arriba a la izquierda: regreso al hub y selector ES / EN (respeta safe areas). */
export function WrappedChrome() {
  return (
    <div className="fixed top-[calc(12px+env(safe-area-inset-top,0px))] left-[max(12px,env(safe-area-inset-left,0px))] z-40 flex items-center gap-2">
      <BackToHub />
      <LanguageSwitch />
    </div>
  );
}
