'use client';

import { motion } from 'framer-motion';
import { Crown, Plus } from './icons';
import { Arena } from '@/lib/contract';
import { clampLen, shortAddr } from '@/lib/format';

export interface ArenaIndexProps {
  arenas: Arena[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onFound: () => void;
}

export function ArenaIndex({ arenas, selectedId, onSelect, onFound }: ArenaIndexProps) {
  return (
    <nav aria-label="Thrones index" className="stone" style={{ padding: '0.85rem', display: 'grid', gap: '0.6rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
        <span className="micro-label">Thrones</span>
        <button
          className="btn btn-bronze"
          onClick={onFound}
          style={{ minHeight: 36, padding: '0 0.65rem', fontSize: '0.8rem' }}
          aria-label="Found a new throne"
        >
          <Plus size={14} aria-hidden="true" />
          Found
        </button>
      </div>
      <div className="hairline" />
      <ul style={{ listStyle: 'none', display: 'grid', gap: '0.4rem', margin: 0, padding: 0 }}>
        {arenas.map((a) => {
          const active = a.id === selectedId;
          return (
            <li key={a.id}>
              <button
                onClick={() => onSelect(a.id)}
                aria-current={active ? 'true' : undefined}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  display: 'grid',
                  gap: 4,
                  padding: '0.6rem 0.7rem',
                  minHeight: 44,
                  borderRadius: 'var(--radius)',
                  border: `1px solid ${active ? 'var(--accent-dim)' : 'var(--hairline)'}`,
                  background: active ? 'rgba(63, 182, 160, 0.08)' : 'var(--surface-2)',
                  boxShadow: active ? 'none' : 'var(--engrave)',
                  position: 'relative',
                }}
              >
                {active ? (
                  <motion.span
                    layoutId="arena-marker"
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: 3,
                      background: 'var(--accent)',
                    }}
                  />
                ) : null}
                <span
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontWeight: 600,
                    fontSize: '0.88rem',
                    color: active ? 'var(--marble)' : 'var(--muted)',
                  }}
                >
                  <Crown
                    size={13}
                    color={active ? 'var(--bronze)' : 'var(--faint)'}
                    aria-hidden="true"
                  />
                  {clampLen(a.topic, 34)}
                </span>
                <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--faint)' }}>
                  {a.id} {'\u00b7'} {shortAddr(a.holder)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
