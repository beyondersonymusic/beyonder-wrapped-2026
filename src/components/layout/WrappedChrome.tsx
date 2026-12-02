import { BackToHub } from './BackToHub';
import { LanguageSwitch } from './LanguageSwitch';

/** Controles fijos arriba: regreso al hub (izquierda) y selector ES / EN (derecha) (respeta safe areas). */
export function WrappedChrome() {
  return (
    <>
      <div className="fixed top-[calc(12px+env(safe-area-inset-top,0px))] left-[max(12px,env(safe-area-inset-left,0px))] z-40">
        <BackToHub />
      </div>
      <div className="fixed top-[calc(12px+env(safe-area-inset-top,0px))] right-[max(12px,env(safe-area-inset-right,0px))] z-40">
        <LanguageSwitch />
      </div>
    </>
  );
}
