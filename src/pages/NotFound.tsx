import { Link } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { SITE_TITLE } from '../data/regions';
import { SHARED_ASSETS } from '../data/assets';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useI18n } from '../i18n/useI18n';
import { LanguageSwitch } from '../components/layout/LanguageSwitch';

/** 404 con la identidad del proyecto: un disco "rayado". */
export default function NotFound() {
  const { t } = useI18n();
  useDocumentMeta(`${t('nf.meta')} | ${SITE_TITLE}`);
  return (
    <main className="relative isolate flex min-h-svh flex-col items-center justify-center overflow-hidden bg-ink px-6 py-16 text-center text-paper">
      <div className="grain" aria-hidden="true" />
      <LanguageSwitch className="absolute top-4 right-4 z-10" />
      <div
        aria-hidden="true"
        className="shape-blob absolute -top-24 -right-24 -z-10 h-72 w-72 bg-pink"
      />
      <div
        aria-hidden="true"
        className="shape-star absolute bottom-16 -left-6 -z-10 h-28 w-28 bg-lime"
      />
      <div className="relative w-[min(60vw,240px)]" aria-hidden="true">
        <div className="vinyl-disc relative w-full" style={{ aspectRatio: '1' }}>
          <div className="absolute inset-[31%] grid place-items-center rounded-full bg-paper">
            <img src={SHARED_ASSETS.beyonderMark} alt="" className="w-[60%]" />
          </div>
        </div>
      </div>
      <p className="font-display mt-10 text-sm tracking-[0.3em] text-lime uppercase">Error 404</p>
      <h1 className="font-display mt-3 text-[clamp(30px,8vw,56px)] leading-tight font-bold uppercase">
        {t('nf.title')}
      </h1>
      <p className="mt-4 max-w-md text-paper/75">{t('nf.body')}</p>
      <Link
        to="/"
        className="font-display mt-9 inline-flex min-h-12 items-center gap-2 rounded-full bg-lime px-6 text-sm font-bold text-ink transition hover:scale-[1.03]"
      >
        <ArrowLeft size={18} aria-hidden="true" /> {t('nf.back')}
      </Link>
    </main>
  );
}
