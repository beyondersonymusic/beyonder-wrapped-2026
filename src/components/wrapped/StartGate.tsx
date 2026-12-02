import { motion, useReducedMotion } from 'motion/react';
import { Headphones, Play } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { RegionConfig } from '../../types/region';
import { SHARED_ASSETS } from '../../data/assets';
import { useI18n } from '../../i18n/useI18n';

interface StartGateProps {
  region: RegionConfig;
  onStart: () => void;
  onSkip: () => void;
}

/**
 * Pantalla de inicio. Los navegadores bloquean el audio sin interacción, así que la música se inicia
 * desde el click de "Comenzar mi Wrapped" (audio.play() síncrono en el handler).
 */
export function StartGate({ region, onStart, onSkip }: StartGateProps) {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const btnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => btnRef.current?.focus({ preventScroll: true }), []);

  return (
    <motion.section
      className="fixed inset-0 z-30 isolate flex flex-col items-center overflow-x-hidden overflow-y-auto bg-ink px-6 pt-[calc(72px+env(safe-area-inset-top,0px))] pb-[calc(40px+env(safe-area-inset-bottom,0px))] text-center text-paper"
      exit={reduce ? undefined : { opacity: 0, scale: 1.04, transition: { duration: 0.45 } }}
      aria-labelledby="gate-title"
    >
      <div className="grain" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="shape-blob absolute -bottom-24 -left-24 -z-10 h-72 w-72 bg-pink"
      />
      <div
        aria-hidden="true"
        className="shape-star absolute top-20 -right-8 -z-10 h-28 w-28 bg-lime"
      />
      <div
        aria-hidden="true"
        className="shape-check absolute -right-14 bottom-24 -z-10 h-32 w-32 text-plum"
      />

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative my-auto flex w-full max-w-md flex-col items-center"
      >
        <div
          className="gate-spin vinyl-disc relative w-[min(56vw,220px)] animate-[hub-spin_8s_linear_infinite]"
          style={{ aspectRatio: '1' }}
          aria-hidden="true"
        >
          <div
            className="absolute inset-[31%] grid place-items-center rounded-full"
            style={{ background: '#F6F6F6' }}
          >
            <img src={SHARED_ASSETS.beyonderMark} alt="" className="w-[60%]" />
          </div>
        </div>

        <img
          src={region.logo.src}
          alt={region.logo.alt}
          className={`mt-9 invert ${region.logo.wide ? 'h-12' : 'h-16'} w-auto`}
        />
        {region.logo.showRegionName && (
          <p className="font-slab mt-3 text-[15px] tracking-[0.16em] uppercase">
            {t(`region.${region.id}.name`)}
          </p>
        )}
        <p className="font-display mt-6 text-[13px] tracking-wide text-paper/70">{t('gate.tag')}</p>
        <h1
          id="gate-title"
          className="font-display mt-1 text-[clamp(34px,10vw,54px)] leading-tight font-bold uppercase"
        >
          Wrapped <span className="font-light tracking-[0.12em]">2026</span>
        </h1>

        <button
          ref={btnRef}
          type="button"
          onClick={onStart}
          className="font-display mt-9 inline-flex min-h-14 items-center gap-3 rounded-full bg-lime py-3 pr-7 pl-3 text-[15px] font-bold text-ink shadow-[0_12px_30px_rgba(170,232,0,.25)] transition hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-paper"
        >
          <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-lime">
            <Play size={18} fill="currentColor" aria-hidden="true" />
          </span>
          {t('gate.start')}
        </button>
        {region.audio ? (
          <>
            <p className="mt-4 inline-flex items-center gap-2 text-sm text-paper/75">
              <Headphones size={16} aria-hidden="true" /> {t('gate.music')}
            </p>
            <button
              type="button"
              onClick={onSkip}
              className="mt-5 min-h-11 rounded-full px-4 text-sm font-semibold text-paper/70 underline decoration-paper/30 underline-offset-4 transition hover:text-paper"
            >
              {t('gate.skip')}
            </button>
          </>
        ) : (
          <p className="mt-4 text-sm text-paper/75">{t('gate.noMusic')}</p>
        )}
      </motion.div>
    </motion.section>
  );
}
