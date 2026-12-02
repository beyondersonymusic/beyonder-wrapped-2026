import type { CSSProperties } from 'react';
import type { CountEntry } from '../../types/region';

/** Lista de totales con barra proporcional (.tl del original). */
export function TotalsList({ items, variant = '' }: { items: CountEntry[]; variant?: '' | 'g' }) {
  const mx = Math.max(...items.map((a) => a[1]));
  return (
    <div className={`tl ${variant}`}>
      {items.map(([label, count], i) => (
        <div key={`${label}-${i}`}>
          <span>{label}</span>
          <i style={{ '--w': `${(count / mx) * 100}%` } as CSSProperties} />
          <b>{count}</b>
        </div>
      ))}
    </div>
  );
}
