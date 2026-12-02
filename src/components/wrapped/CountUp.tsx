/**
 * Número animado. El texto lo escribe useWrappedMotion (conteo con easing al entrar en pantalla),
 * por eso el elemento se renderiza sin hijos: React nunca sobrescribe el valor.
 */
export function CountUp({ value, className = 'big r' }: { value: number; className?: string }) {
  return <div className={className} data-c={value} aria-label={value.toLocaleString('es-MX')} />;
}
