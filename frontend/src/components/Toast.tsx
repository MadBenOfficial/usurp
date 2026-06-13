'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Check, ExternalLink, Loader2, X } from './icons';
import { EXPLORER } from '@/lib/contract';

export type ToastKind = 'loading' | 'success' | 'error' | 'info';

export interface ToastItem {
  id: number;
  kind: ToastKind;
  title: string;
  body?: string;
  txHash?: string;
}

let counter = 0;
type Listener = (t: ToastItem) => void;
type Dismisser = (id: number) => void;
const addListeners = new Set<Listener>();
const dismissListeners = new Set<Dismisser>();

export function pushToast(t: Omit<ToastItem, 'id'>): number {
  const id = ++counter;
  const item: ToastItem = { id, ...t };
  addListeners.forEach((l) => l(item));
  return id;
}

export function dismissToast(id: number): void {
  dismissListeners.forEach((d) => d(id));
}

function kindColor(kind: ToastKind): string {
  switch (kind) {
    case 'success':
      return 'var(--ok)';
    case 'error':
      return 'var(--danger)';
    case 'info':
      return 'var(--bronze)';
    default:
      return 'var(--accent)';
  }
}

function KindIcon({ kind }: { kind: ToastKind }) {
  const c = kindColor(kind);
  if (kind === 'loading') {
    return (
      <motion.span
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, ease: 'linear', duration: 1 }}
        style={{ display: 'inline-flex', color: c }}
      >
        <Loader2 size={16} aria-hidden="true" />
      </motion.span>
    );
  }
  if (kind === 'error') return <AlertTriangle size={16} color={c} aria-hidden="true" />;
  return <Check size={16} color={c} aria-hidden="true" />;
}

export function ToastHost() {
  const [items, setItems] = useState<ToastItem[]>([]);

  const remove = useCallback((id: number) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const onAdd: Listener = (t) => {
      setItems((prev) => [...prev.filter((p) => p.id !== t.id), t]);
      if (t.kind === 'success' || t.kind === 'info') {
        setTimeout(() => remove(t.id), 7000);
      }
    };
    const onDismiss: Dismisser = (id) => remove(id);
    addListeners.add(onAdd);
    dismissListeners.add(onDismiss);
    return () => {
      addListeners.delete(onAdd);
      dismissListeners.delete(onDismiss);
    };
  }, [remove]);

  return (
    <div
      aria-live="polite"
      style={{
        position: 'fixed',
        right: '1rem',
        bottom: '1rem',
        zIndex: 80,
        display: 'flex',
        flexDirection: 'column',
        gap: '0.6rem',
        maxWidth: 'min(92vw, 380px)',
      }}
    >
      <AnimatePresence>
        {items.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, x: 40, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            className="stone"
            style={{
              padding: '0.8rem 0.9rem',
              borderLeft: `3px solid ${kindColor(t.kind)}`,
              display: 'flex',
              gap: '0.65rem',
              alignItems: 'flex-start',
            }}
          >
            <span style={{ marginTop: 2 }}>
              <KindIcon kind={t.kind} />
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{t.title}</div>
              {t.body ? (
                <div style={{ color: 'var(--muted)', fontSize: '0.82rem', marginTop: 2 }}>
                  {t.body}
                </div>
              ) : null}
              {t.txHash ? (
                <a
                  href={`${EXPLORER}/tx/${t.txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mono"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    color: 'var(--accent)',
                    fontSize: '0.78rem',
                    marginTop: 4,
                  }}
                >
                  View transaction
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              ) : null}
            </div>
            <button
              onClick={() => remove(t.id)}
              aria-label="Dismiss notification"
              style={{ color: 'var(--faint)', padding: 2 }}
            >
              <X size={15} aria-hidden="true" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
