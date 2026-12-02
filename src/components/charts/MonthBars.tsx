/** Barras de actividad por mes (crecimiento ligado al scroll vía useWrappedMotion). */
export function MonthBars({
  values,
  labels,
  peak,
}: {
  values: number[];
  labels: string[];
  peak: number;
}) {
  const mx = Math.max(...values);
  return (
    <>
      <div
        className="bars"
        role="img"
        aria-label={labels.map((l, i) => `${l}: ${values[i]}`).join(', ')}
      >
        {values.map((v, i) => (
          <div
            key={i}
            className={i === peak ? 'pk' : undefined}
            style={{ height: `${Math.max(2, (v / mx) * 100)}%`, transitionDelay: `${i * 60}ms` }}
          >
            <em>{v}</em>
          </div>
        ))}
      </div>
      <div className="lbl" aria-hidden="true">
        {labels.map((m, i) => (
          <span key={i}>{m.slice(0, 1)}</span>
        ))}
      </div>
    </>
  );
}
