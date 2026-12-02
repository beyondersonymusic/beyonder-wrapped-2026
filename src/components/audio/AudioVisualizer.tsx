const BARS = [0, 0.25, 0.1, 0.4, 0.18];

/** Visualizador decorativo (CSS). Solo se anima mientras suena; respeta prefers-reduced-motion. */
export function AudioVisualizer({
  active,
  color,
  className = '',
}: {
  active: boolean;
  color: string;
  className?: string;
}) {
  return (
    <span
      className={`flex h-4 items-end gap-[3px] ${active ? 'eq-on' : ''} ${className}`}
      aria-hidden="true"
    >
      {BARS.map((d, i) => (
        <span
          key={i}
          className="eq-bar block h-full w-[3px] rounded-full"
          style={{
            background: color,
            animationDelay: `-${d}s`,
            animationDuration: `${0.75 + i * 0.09}s`,
          }}
        />
      ))}
    </span>
  );
}
