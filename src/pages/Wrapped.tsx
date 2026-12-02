import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { AnimatePresence } from 'motion/react';
import type { RegionConfig, RegionContent } from '../types/region';
import type { PublicBeyondBordersProject, PublicRegionEditorial } from '../types/editorial';
import { REGION_BY_PATH, SITE_TITLE } from '../data/regions';
import { useAudioControls } from '../hooks/useAudio';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { StartGate } from '../components/wrapped/StartGate';
import { WrappedExperience } from '../components/wrapped/WrappedExperience';
import { AudioPlayer } from '../components/audio/AudioPlayer';
import { WrappedChrome } from '../components/layout/WrappedChrome';
import { useI18n } from '../i18n/useI18n';
import NotFound from './NotFound';

export default function WrappedPage() {
  const { regionPath = '' } = useParams();
  const region = REGION_BY_PATH[regionPath];
  if (!region) return <NotFound />;
  // key: cambiar de región remonta todo (detiene la canción anterior y vuelve a pedir interacción).
  return <RegionWrapped key={region.id} region={region} />;
}

function RegionWrapped({ region }: { region: RegionConfig }) {
  const { t } = useI18n();
  const controls = useAudioControls();
  const [data, setData] = useState<{
    content: RegionContent;
    editorial: PublicRegionEditorial;
    beyondBorders: PublicBeyondBordersProject[];
  } | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [started, setStarted] = useState(false);

  useDocumentMeta(`${t(`region.${region.id}.title`)} | ${SITE_TITLE}`, region.theme.themeColor);

  // Datos de la región, su editorial y Beyond Borders bajo demanda (chunks independientes).
  useEffect(() => {
    let alive = true;
    Promise.all([
      region.load(),
      region.loadEditorial(),
      // LREG no tiene Beyond Borders.
      region.id === 'lreg'
        ? Promise.resolve({ default: [] as PublicBeyondBordersProject[] })
        : import('virtual:wrapped-editorial/beyond-borders'),
    ])
      .then(([c, e, bb]) => {
        if (alive) setData({ content: c.default, editorial: e.default, beyondBorders: bb.default });
      })
      .catch(() => alive && setLoadFailed(true));
    return () => {
      alive = false;
    };
  }, [region]);

  // Prepara solo la canción de esta región (sin descargarla) y la libera al salir.
  useEffect(() => {
    // Sin audio (LREG) no hay pista: la experiencia arranca sin música.
    if (region.audio) controls.loadTrack(region.id, region.audio);
    return () => controls.unload({ fade: true });
  }, [controls, region]);

  const begin = (withMusic: boolean) => {
    // play() se invoca aquí, dentro del gesto del usuario.
    if (withMusic && region.audio) controls.startFromGesture();
    else controls.markInteracted();
    setStarted(true);
    window.scrollTo(0, 0);
  };

  return (
    <>
      <WrappedChrome />
      <AnimatePresence mode="wait">
        {!started && (
          <StartGate
            key="gate"
            region={region}
            onStart={() => begin(!!region.audio)}
            onSkip={() => begin(false)}
          />
        )}
      </AnimatePresence>
      {started && data && <WrappedExperience region={region} {...data} />}
      {started && !data && (
        <div
          className="grid min-h-svh place-items-center bg-ink px-6 text-center text-paper"
          role="status"
        >
          {loadFailed ? (
            <p>
              {t('load.error')}{' '}
              <button type="button" className="underline" onClick={() => window.location.reload()}>
                {t('load.retry')}
              </button>
            </p>
          ) : (
            <p className="font-display animate-pulse text-sm tracking-widest uppercase">
              {t('load.loading')}
            </p>
          )}
        </div>
      )}
      {started && region.audio && <AudioPlayer region={region} />}
    </>
  );
}
