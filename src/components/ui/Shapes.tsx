import type { CSSProperties } from 'react';

/** Formas decorativas de los prototipos (blob, damero y estrella). */
export const Blob = ({ style }: { style: CSSProperties }) => (
  <div className="blob" style={style} aria-hidden="true" />
);
export const Check = ({ style }: { style: CSSProperties }) => (
  <div className="check" style={style} aria-hidden="true" />
);
export const StarShape = ({
  style,
  className = '',
}: {
  style: CSSProperties;
  className?: string;
}) => <div className={`star ${className}`.trim()} style={style} aria-hidden="true" />;
