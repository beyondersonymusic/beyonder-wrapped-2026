import type { CSSProperties } from 'react';
import { useI18n } from '../../i18n/useI18n';
import type { HeatCell } from '../../utils/wrapped';

/** Calendario de calor (11 meses × 11 grupos de días). */
export function HeatGrid({ rows }: { rows: { label: string; cells: HeatCell[] }[] }) {
  const { t } = useI18n();
  return (
    <div className="heat" role="img" aria-label={t('heat.aria')}>
      {rows.map((row) => [
        <span key={row.label}>{row.label}</span>,
        ...row.cells.map((c, g) => (
          <i
            key={`${row.label}-${g}`}
            className={c.level ? `l${c.level}` : undefined}
            title={c.title}
            style={{ animationDelay: `${c.delayMs}ms`, '--fo': c.finalOpacity } as CSSProperties}
          />
        )),
      ])}
    </div>
  );
}
