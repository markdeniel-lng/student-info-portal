import type { ReactNode } from 'react';

/** Loading indicator shown while Firestore data is being fetched. */
export function Loader({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="state state--loading" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

/** Shown when a list has no items (or no search results). */
export function EmptyState({ title, message, action }: { title: string; message?: string; action?: ReactNode }) {
  return (
    <div className="state state--empty">
      <div className="state__icon" aria-hidden="true">
        ∅
      </div>
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {action}
    </div>
  );
}

/** Inline alert box for errors, warnings and information. */
export function Alert({ type = 'error', children }: { type?: 'error' | 'info' | 'success'; children: ReactNode }) {
  return (
    <div className={`alert alert--${type}`} role={type === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}
