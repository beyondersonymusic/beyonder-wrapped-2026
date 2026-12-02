import { useI18n } from '../../i18n/useI18n';
import { track } from '../../lib/analytics';
import type { Lang } from '../../i18n/dictionary';

const OPTIONS: { id: Lang; label: string; name: string }[] = [
  { id: 'es', label: 'ES', name: 'Español' },
  { id: 'en', label: 'EN', name: 'English' },
];

/** Selector compacto ES / EN. Cambia el idioma sin recargar ni interrumpir la música. */
export function LanguageSwitch({ className = '' }: { className?: string }) {
  const { lang, setLang, t } = useI18n();
  return (
    <div
      role="group"
      aria-label={t('lang.label')}
      className={`inline-flex h-11 items-center rounded-full bg-ink/80 p-0.5 text-sm font-bold text-paper shadow-[0_6px_20px_rgba(0,0,0,.35)] ring-1 ring-paper/15 backdrop-blur-md ${className}`}
    >
      {OPTIONS.map((o) => (
        <button
          key={o.id}
          type="button"
          lang={o.id}
          aria-label={o.name}
          aria-pressed={lang === o.id}
          onClick={() => {
            if (o.id !== lang) track('language_change', { interaction_type: o.id });
            setLang(o.id);
          }}
          className={`h-10 min-w-11 rounded-full px-3 transition ${
            lang === o.id ? 'bg-lime text-ink' : 'text-paper/80 hover:text-paper'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
