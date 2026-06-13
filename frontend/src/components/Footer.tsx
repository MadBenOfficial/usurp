'use client';

import { useState } from 'react';
import { BookOpen, Check, Copy, Droplet, ExternalLink } from './icons';
import { CONTRACT_ADDRESS, DOCS, EXPLORER, FAUCET } from '@/lib/contract';
import { copyText, shortAddr } from '@/lib/format';

const ZERO = '0x0000000000000000000000000000000000000000';

export function Footer() {
  const [copied, setCopied] = useState(false);
  const deployed = CONTRACT_ADDRESS.toLowerCase() !== ZERO;

  const onCopy = async () => {
    const ok = await copyText(CONTRACT_ADDRESS);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const linkStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    color: 'var(--muted)',
    fontSize: '0.84rem',
  };

  return (
    <footer
      style={{
        marginTop: '3rem',
        borderTop: '1px solid var(--hairline-strong)',
        background: 'var(--surface)',
        boxShadow: 'var(--emboss)',
      }}
    >
      <div className="shell" style={{ padding: '1.6rem 1.25rem', display: 'grid', gap: '1rem', justifyItems: 'center', textAlign: 'center' }}>
        <span className="display" style={{ letterSpacing: '0.3em', textIndent: '0.3em', fontSize: '1.1rem' }}>
          USURP
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          <span className="micro-label">Contract</span>
          {deployed ? (
            <a href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`} target="_blank" rel="noopener noreferrer" className="mono" style={{ ...linkStyle, color: 'var(--accent)' }}>
              {shortAddr(CONTRACT_ADDRESS)}
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          ) : (
            <span className="mono" style={{ fontSize: '0.84rem', color: 'var(--faint)' }}>
              Not deployed yet
            </span>
          )}
          <button onClick={onCopy} aria-label="Copy contract address" style={{ color: 'var(--accent)' }}>
            {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          </button>
        </div>

        <div style={{ display: 'flex', gap: '1.4rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <a href={FAUCET} target="_blank" rel="noopener noreferrer" style={linkStyle}>
            <Droplet size={14} aria-hidden="true" />
            Faucet
            <ExternalLink size={11} aria-hidden="true" />
          </a>
          <a href={EXPLORER} target="_blank" rel="noopener noreferrer" style={linkStyle}>
            Explorer
            <ExternalLink size={11} aria-hidden="true" />
          </a>
          <a href={DOCS} target="_blank" rel="noopener noreferrer" style={linkStyle}>
            <BookOpen size={14} aria-hidden="true" />
            Docs
            <ExternalLink size={11} aria-hidden="true" />
          </a>
        </div>

        <p style={{ color: 'var(--faint)', fontSize: '0.76rem', maxWidth: 460 }}>
          Thrones of ideas settled by AI consensus on GenLayer Bradbury Testnet.
        </p>
      </div>
    </footer>
  );
}
