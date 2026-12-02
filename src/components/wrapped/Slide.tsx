import type { ReactNode } from 'react';
import type { SlideBg } from '../../utils/wrapped';

interface SlideProps {
  bg: SlideBg;
  className?: string;
  /** Formas decorativas (se renderizan antes del contenido, como en el original). */
  decor?: ReactNode;
  label?: string;
  children: ReactNode;
}

/** Sección a pantalla del Wrapped. La clase `in` la gestiona useWrappedMotion. */
export function Slide({ bg, className, decor, label, children }: SlideProps) {
  return (
    <section className={`s ${bg}${className ? ' ' + className : ''}`} aria-label={label}>
      {decor}
      {children}
    </section>
  );
}
