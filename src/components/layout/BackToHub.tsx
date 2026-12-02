import { Link } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';

/** Regreso al hub desde cualquier Wrapped. */
export function BackToHub() {
  const { t } = useI18n();
  return (
    <Link
      to="/"
      className="inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full bg-ink/80 px-3 text-sm font-semibold text-paper shadow-[0_6px_20px_rgba(0,0,0,.35)] ring-1 ring-paper/15 backdrop-blur-md transition hover:bg-ink sm:px-4"
      aria-label={t('back.aria')}
    >
      <ArrowLeft size={18} aria-hidden="true" />
      <span className="hidden sm:inline">{t('back.label')}</span>
    </Link>
  );
}
