'use client';

import { ReactNode } from 'react';
import { Landmark } from './icons';

export interface EmptyStateProps {
  title: string;
  body: string;
  action?: ReactNode;
}

export function EmptyState({ title, body, action }: EmptyStateProps) {
  return (
    <div
      className="stone"
      style={{
        padding: '2.5rem 1.5rem',
        textAlign: 'center',
        display: 'grid',
        justifyItems: 'center',
        gap: '0.75rem',
        boxShadow: 'var(--engrave)',
      }}
    >
      <span style={{ color: 'var(--faint)' }}>
        <Landmark size={36} aria-hidden="true" />
      </span>
      <h3 className="display" style={{ fontSize: '1.3rem', letterSpacing: '0.04em' }}>
        {title}
      </h3>
      <p style={{ color: 'var(--muted)', maxWidth: 420, fontSize: '0.92rem' }}>{body}</p>
      {action ? <div style={{ marginTop: '0.4rem' }}>{action}</div> : null}
    </div>
  );
}
