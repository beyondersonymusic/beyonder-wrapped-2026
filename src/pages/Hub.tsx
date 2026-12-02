import { motion, useReducedMotion } from 'motion/react';
import { REGIONS, SITE_TITLE } from '../data/regions';
import { SHARED_ASSETS } from '../data/assets';
import { RegionCard } from '../components/hub/RegionCard';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useI18n } from '../i18n/useI18n';
import { LanguageSwitch } from '../components/layout/LanguageSwitch';

const TICKER = ['hub.t1', 'hub.t2', 'hub.t3', 'hub.t4', 'hub.t5', 'hub.t6'] as const;

export default function Hub() {
  const { t } = useI18n();
  useDocumentMeta(SITE_TITLE, '#080816');
  const reduce = useReducedMotion();
  const rise = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 28 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <div className="relative min-h-svh overflow-x-clip bg-ink text-paper">
      <div className="grain" aria-hidden="true" />

      {/* ---------- Hero ---------- */}
      <header className="relative z-10 mx-auto max-w-7xl px-4 pt-[calc(68px+env(safe-area-inset-top,0px))] sm:px-8 lg:px-12">
        <div className="flex items-center justify-between gap-3">
          <img
            src={SHARED_ASSETS.beyonderLogo}
            alt="Beyonder"
            className="h-6 w-auto invert sm:h-7"
          />
          <div className="fixed top-[calc(12px+env(safe-area-inset-top,0px))] left-[max(12px,env(safe-area-inset-left,0px))] z-40">
            <LanguageSwitch />
          </div>
          <img
            src={SHARED_ASSETS.sonyMusicLogo}
            alt="Sony Music"
            className="h-10 w-auto invert sm:h-12"
          />
        </div>

        <div className="relative grid items-center gap-10 pt-14 pb-12 sm:pt-20 lg:grid-cols-[1.25fr_1fr] lg:pb-20">
          {/* formas decorativas */}
          <div
            aria-hidden="true"
            className="shape-star absolute -top-2 left-[58%] hidden h-24 w-24 bg-lime sm:block lg:left-[48%]"
          />
          <div
            aria-hidden="true"
            className="shape-blob absolute -right-24 top-6 h-64 w-64 bg-pink opacity-90 lg:hidden"
          />

          <div className="@container relative z-10">
            <motion.p
              {...rise(0.05)}
              className="font-display text-[12px] font-medium tracking-[0.28em] text-lime uppercase sm:text-sm"
            >
              BEYONDER × SONY MUSIC
            </motion.p>
            <motion.h1
              {...rise(0.15)}
              className="font-display mt-5 leading-[0.92] font-bold tracking-[-0.02em] uppercase"
            >
              <span
                className="block text-[min(26cqw,184px)] text-transparent"
                style={{ WebkitTextStroke: '2px #F6F6F6' }}
              >
                2026
              </span>
              <span className="block text-[min(15cqw,128px)]">
                Wrapped<span className="text-pink">.</span>
              </span>
            </motion.h1>
            <motion.p
              {...rise(0.3)}
              className="font-display mt-7 max-w-xl text-lg leading-snug font-medium sm:text-2xl"
            >
              {t('hub.subtitle')}
            </motion.p>
            <motion.p
              {...rise(0.4)}
              className="mt-4 max-w-lg text-[15px] leading-relaxed text-paper/75 sm:text-base"
            >
              {t('hub.desc')}
            </motion.p>
          </div>

          {/* Tornamesa decorativa */}
          <motion.div
            {...(reduce
              ? {}
              : {
                  initial: { opacity: 0, scale: 0.9, rotate: -8 },
                  animate: { opacity: 1, scale: 1, rotate: 0 },
                  transition: { duration: 1.1, delay: 0.25, ease: [0.22, 1, 0.36, 1] as const },
                })}
            aria-hidden="true"
            className="relative mx-auto hidden w-full max-w-[420px] lg:block"
          >
            <div className="shape-blob absolute -top-10 -right-16 h-72 w-72 bg-pink" />
            <div className="shape-check absolute -bottom-8 -left-10 h-36 w-36 text-plum" />
            <div className="relative aspect-[1.04] rounded-[28px] bg-[linear-gradient(160deg,#34345a,#16162c)] shadow-[0_30px_60px_rgba(0,0,0,.5),inset_0_1px_0_rgba(255,255,255,.18)]">
              <div
                className="gate-spin vinyl-disc absolute top-[7%] left-[5%] w-[78%] animate-[hub-spin_9s_linear_infinite]"
                style={{ aspectRatio: '1' }}
              >
                <div className="absolute inset-[31%] grid place-items-center rounded-full bg-paper">
                  <img src={SHARED_ASSETS.beyonderMark} alt="" className="w-[62%]" />
                </div>
              </div>
              <span className="absolute right-[8%] bottom-[8%] h-2.5 w-2.5 rounded-full bg-lime shadow-[0_0_10px_#AAE800]" />
            </div>
          </motion.div>
        </div>
      </header>

      {/* ---------- Ticker ---------- */}
      <div
        aria-hidden="true"
        className="relative z-10 -rotate-1 overflow-hidden border-y-2 border-ink bg-lime py-3 text-ink"
      >
        <div className="hub-marquee flex w-max gap-8 whitespace-nowrap">
          {[0, 1].map((k) => (
            <div key={k} className="flex gap-8">
              {[...TICKER, ...TICKER].map((k, i) => (
                <span
                  key={i}
                  className="font-display flex items-center gap-8 text-sm font-bold tracking-wide uppercase"
                >
                  {t(k)}
                  <span className="shape-star inline-block h-4 w-4 bg-pink" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ---------- Selector ---------- */}
      <main
        id="regiones"
        className="relative z-10 mx-auto max-w-7xl px-4 pt-16 pb-20 sm:px-8 lg:px-12"
      >
        <motion.div {...rise(0.1)} className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-[clamp(28px,6vw,52px)] leading-none font-bold uppercase">
            {t('hub.select')}
          </h2>
          <p className="max-w-xs text-sm text-paper/60">{t('hub.selectHint')}</p>
        </motion.div>

        <ul className="grid grid-cols-1 gap-x-10 gap-y-10 pr-6 sm:grid-cols-2 sm:pr-10 lg:grid-cols-3 lg:gap-x-14 lg:pr-14">
          {REGIONS.map((r, i) => (
            <motion.li
              key={r.id}
              {...(reduce
                ? {}
                : {
                    initial: { opacity: 0, y: 40 },
                    whileInView: { opacity: 1, y: 0 },
                    viewport: { once: true, margin: '0px 0px -10% 0px' },
                    transition: {
                      duration: 0.7,
                      delay: (i % 3) * 0.08,
                      ease: [0.22, 1, 0.36, 1] as const,
                    },
                  })}
            >
              <RegionCard region={r} index={i} />
            </motion.li>
          ))}
        </ul>
      </main>

      {/* ---------- Footer ---------- */}
      <footer className="relative z-10 border-t border-paper/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 pt-8 pb-[max(32px,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
          <p className="font-display text-sm font-bold tracking-wide uppercase">
            Beyonder × Sony Music · 2026
          </p>
          <p className="text-sm text-paper/65">{t('hub.footer2')}</p>
        </div>
      </footer>
    </div>
  );
}
