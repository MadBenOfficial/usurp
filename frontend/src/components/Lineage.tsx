'use client';

import { motion } from 'framer-motion';
import { Crown, Flame } from './icons';
import { Arena } from '@/lib/contract';
import { ordinal, reignWord, shortAddr } from '@/lib/format';

export interface LineageProps {
  arena: Arena;
}

export function Lineage({ arena }: LineageProps) {
  const lineage = arena.lineage;

  return (
    <section aria-label="Dynasty lineage">
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem', marginBottom: '1rem' }}>
        <h3 className="display" style={{ fontSize: '1.5rem', letterSpacing: '0.06em' }}>
          Dynasty
        </h3>
        <span className="micro-label">Succession, newest first</span>
      </div>

      {lineage.length === 0 ? (
        <div
          className="stone"
          style={{ padding: '1.4rem', color: 'var(--muted)', fontSize: '0.9rem' }}
        >
          No ruler has fallen here. The founding claim still reigns unbroken.
        </div>
      ) : (
        <div style={{ position: 'relative', paddingLeft: '1.6rem' }}>
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 7,
              top: 4,
              bottom: 4,
              width: 2,
              background: 'var(--hairline-strong)',
            }}
          />
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '0.9rem' }}>
            {/* Current ruler crown at the top of the descent */}
            <motion.li
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              style={{ position: 'relative' }}
            >
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: '-1.6rem',
                  top: 6,
                  width: 16,
                  height: 16,
                  borderRadius: '50%',
                  background: 'var(--accent)',
                  border: '2px solid var(--basalt)',
                }}
              />
              <div
                className="stone"
                style={{ padding: '0.9rem 1rem', borderColor: 'var(--accent-dim)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className="badge badge-accent">
                    <Crown size={11} aria-hidden="true" />
                    Reigning
                  </span>
                  <span className="mono" style={{ fontSize: '0.78rem' }}>
                    {shortAddr(arena.holder)}
                  </span>
                  <span style={{ color: 'var(--faint)', fontSize: '0.78rem' }}>
                    {ordinal(arena.reign_index)} reign {'\u00b7'} {reignWord(arena.defenses)}
                  </span>
                </div>
                <p style={{ marginTop: 8, fontSize: '0.92rem' }}>{arena.claim}</p>
              </div>
            </motion.li>

            {lineage.map((entry, i) => (
              <motion.li
                key={`${entry.ruler}-${entry.reign_index}-${i}`}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ delay: Math.min(i * 0.04, 0.3) }}
                style={{ position: 'relative' }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: '-1.6rem',
                    top: 6,
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    background: 'var(--surface-2)',
                    border: '2px solid var(--faint)',
                  }}
                />
                <div className="stone" style={{ padding: '0.9rem 1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--marble)' }}>
                      {shortAddr(entry.ruler)}
                    </span>
                    <span style={{ color: 'var(--faint)', fontSize: '0.78rem' }}>
                      {ordinal(entry.reign_index)} reign {'\u00b7'} {reignWord(entry.defenses)}
                    </span>
                  </div>
                  <p style={{ margin: '8px 0', fontSize: '0.9rem', color: 'var(--muted)' }}>
                    {entry.claim}
                  </p>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: '0.76rem',
                      color: 'var(--danger)',
                    }}
                  >
                    <Flame size={13} aria-hidden="true" />
                    Toppled by
                    <span className="mono" style={{ color: 'var(--marble)' }}>
                      {shortAddr(entry.toppled_by)}
                    </span>
                    , margin {entry.margin}
                  </div>
                </div>
              </motion.li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
