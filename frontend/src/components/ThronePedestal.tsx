'use client';

import { motion } from 'framer-motion';
import { Check, Copy, Crown, Plus, Swords } from './icons';
import { DustCanvas } from './DustCanvas';
import { Arena } from '@/lib/contract';
import { copyText, ordinal, shortAddr } from '@/lib/format';
import { useState } from 'react';

export interface ThronePedestalProps {
  arena: Arena;
  onChallenge: () => void;
  onFound: () => void;
  justChanged?: boolean;
}

function Figure({ label, value }: { label: string; value: string | number }) {
  return (
    <div style={{ display: 'grid', gap: 4, minWidth: 76 }}>
      <span className="numeral" style={{ fontSize: '1.9rem' }}>
        {value}
      </span>
      <span className="micro-label">{label}</span>
    </div>
  );
}

export function ThronePedestal({ arena, onChallenge, onFound, justChanged }: ThronePedestalProps) {
  const [copied, setCopied] = useState(false);

  const onCopyHolder = async () => {
    const ok = await copyText(arena.holder);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <section
      aria-label="Reigning throne"
      className="stone"
      style={{ position: 'relative', overflow: 'hidden', boxShadow: 'var(--engrave)' }}
    >
      <DustCanvas />
      <motion.div
        key={`${arena.id}-${arena.reign_index}`}
        initial={justChanged ? { opacity: 0, y: 24, filter: 'blur(6px)' } : false}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        style={{ position: 'relative', zIndex: 2, padding: 'clamp(1.5rem, 4vw, 2.75rem)' }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <span className="micro-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Crown size={14} color="var(--bronze)" aria-hidden="true" />
            {arena.topic}
          </span>
          <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--faint)' }}>
            {arena.id}
          </span>
        </div>

        <div className="chisel-rule" style={{ margin: '1.1rem 0' }} />

        <h2
          className="display"
          style={{
            fontSize: 'clamp(1.6rem, 4.6vw, 2.9rem)',
            lineHeight: 1.12,
            color: 'var(--marble)',
            textShadow: '0 2px 0 rgba(0,0,0,0.5)',
          }}
        >
          {arena.claim}
        </h2>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginTop: '1rem',
            color: 'var(--muted)',
            fontSize: '0.85rem',
          }}
        >
          <span>Held by</span>
          <span className="mono" style={{ color: 'var(--marble)' }}>
            {shortAddr(arena.holder)}
          </span>
          <button
            onClick={onCopyHolder}
            aria-label="Copy ruler address"
            style={{ color: 'var(--accent)' }}
          >
            {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 'clamp(1rem, 4vw, 2.4rem)',
            flexWrap: 'wrap',
            margin: '1.6rem 0',
          }}
        >
          <Figure label="Reign" value={ordinal(arena.reign_index)} />
          <Figure label="Defenses" value={arena.defenses} />
          <Figure label="Challenges" value={arena.challenges} />
          <Figure label="Past rulers" value={arena.lineage.length} />
        </div>

        <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
          <motion.button
            className="btn btn-primary"
            onClick={onChallenge}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            style={{ minHeight: 50, padding: '0 1.5rem', fontSize: '1rem' }}
          >
            <Swords size={18} aria-hidden="true" />
            Challenge the throne
          </motion.button>
          <button className="btn btn-bronze" onClick={onFound} style={{ minHeight: 50 }}>
            <Plus size={16} aria-hidden="true" />
            Found a new throne
          </button>
        </div>

        {arena.last_winner ? (
          <div
            style={{
              marginTop: '1.3rem',
              paddingTop: '1rem',
              borderTop: '1px solid var(--hairline)',
              color: 'var(--muted)',
              fontSize: '0.82rem',
            }}
          >
            <span className="micro-label">Last ruling</span>
            <p style={{ marginTop: 6 }}>
              {arena.last_winner === 'CHALLENGER'
                ? 'A challenger usurped the throne'
                : 'The holder repelled the last challenge'}
              {arena.last_margin ? `, margin ${arena.last_margin}` : ''}
              {arena.last_note ? `. ${arena.last_note}` : '.'}
            </p>
          </div>
        ) : null}
      </motion.div>
    </section>
  );
}
