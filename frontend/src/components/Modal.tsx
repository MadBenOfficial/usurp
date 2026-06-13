'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ReactNode, useEffect } from 'react';
import { X } from './icons';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: ReactNode;
  closeable?: boolean;
}

export function Modal({ open, onClose, title, eyebrow, children, closeable = true }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && closeable) onClose();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose, closeable]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={() => closeable && onClose()}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 70,
            background: 'rgba(8, 7, 11, 0.78)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0, y: 26, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 26, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            onMouseDown={(e) => e.stopPropagation()}
            className="modal-shell stone"
            style={{
              width: '100%',
              maxWidth: 560,
              maxHeight: '92vh',
              overflowY: 'auto',
              boxShadow: '0 30px 80px rgba(0,0,0,0.6)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '1rem',
                padding: '1.2rem 1.3rem 0.9rem',
                borderBottom: '1px solid var(--hairline-strong)',
              }}
            >
              <div>
                {eyebrow ? (
                  <div className="micro-label" style={{ marginBottom: 6 }}>
                    {eyebrow}
                  </div>
                ) : null}
                <h2 className="display" style={{ fontSize: '1.4rem', letterSpacing: '0.04em' }}>
                  {title}
                </h2>
              </div>
              {closeable ? (
                <button onClick={onClose} aria-label="Close dialog" style={{ color: 'var(--muted)', padding: 4 }}>
                  <X size={20} aria-hidden="true" />
                </button>
              ) : null}
            </div>
            <div style={{ padding: '1.2rem 1.3rem 1.4rem' }}>{children}</div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
