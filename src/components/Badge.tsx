import type { ReactNode } from 'react';

/** Small coloured label, e.g. for student status or announcement category. */
export default function Badge({ tone = 'neutral', children }: { tone?: string; children: ReactNode }) {
  return <span className={`badge badge--${tone.toLowerCase()}`}>{children}</span>;
}
