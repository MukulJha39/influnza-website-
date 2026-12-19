import type { CSSProperties } from 'react';

/** Stagger delay for a `data-reveal` element, in milliseconds. */
export function revealDelay(ms: number): CSSProperties {
  return { '--d': `${ms}ms` } as CSSProperties;
}
