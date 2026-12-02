import { useEffect, useState } from 'react';
import { useI18n } from '../../../i18n/useI18n';
import { track } from '../../../lib/analytics';
import type { SlideBg } from '../../../utils/wrapped';
import { Slide } from '../Slide';
import { buildStickers, deliverStickers } from '../stickers/stickerArt';

/**
 * Regalo secundario: stickers para WhatsApp (diseños originales de Sam, sin cambios). Mantener
 * presionado copia cada sticker; el botón comparte (Web Share) o descarga un ZIP con los 7 stickers.
 */
export function StickersSlide({ bg, names }: { bg: SlideBg; names: string[] }) {
  const { t } = useI18n();
  const [cur, setCur] = useState(0);
  const [urls, setUrls] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const name = names[cur];

  useEffect(() => {
    let alive = true;
    let made: string[] = [];
    buildStickers(name).then((R) => {
      if (!alive) return;
      made = R.map((r) => URL.createObjectURL(r.blob));
      setUrls(made);
    });
    return () => {
      alive = false;
      made.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [name]);

  const onDownload = async () => {
    setBusy(true);
    try {
      await deliverStickers(name);
      // Solo tras completarse (sin nombres de destinatarios: solo el tipo de descarga).
      track('sticker_download', { download_type: 'sticker_pack' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Slide
      bg={bg}
      className="stk-s"
      label={t('sec.stickers')}
      decor={
        <div className="stk-badge" aria-hidden="true">
          {t('stk.badge')}
          <div>{t('stk.hold')}</div>
        </div>
      }
    >
      <h2 className="r">{t('stk.title')}</h2>
      <p className="r" style={{ margin: '-4px 0 18px', fontWeight: 600 }}>
        {t('stk.sub')}
      </p>
      {names.length > 1 && (
        <div className="chips r" role="group" aria-label={t('stk.choose')}>
          {names.map((n, i) => (
            <button
              type="button"
              key={n}
              className={i === cur ? 'on' : undefined}
              aria-pressed={i === cur}
              onClick={() => setCur(i)}
            >
              {n}
            </button>
          ))}
        </div>
      )}
      <div className="stk r">
        <div className="sg" aria-live="polite">
          {urls.map((u, j) => (
            <img key={u} src={u} alt={t('stk.alt', { n: j + 1, name })} />
          ))}
        </div>
      </div>
      <div className="sa r">
        <button type="button" onClick={onDownload} disabled={busy || !urls.length}>
          {busy ? t('stk.busy') : t('stk.download', { name })}
        </button>
      </div>
    </Slide>
  );
}
