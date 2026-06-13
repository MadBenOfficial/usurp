'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Copy, Crown, Flame, Shield, Wallet } from './icons';
import { WalletState } from '@/hooks/useWallet';
import { Arena } from '@/lib/contract';
import { copyText, ordinal, shortAddr } from '@/lib/format';

export interface HeaderProps {
  wallet: WalletState;
  arena: Arena | null;
}

function WalletChip({ wallet }: { wallet: WalletState }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  if (!wallet.hasProvider) {
    return (
      <a
        className="chip"
        href="https://metamask.io/download/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Install a wallet"
      >
        <Wallet size={16} aria-hidden="true" />
        <span>Install wallet</span>
      </a>
    );
  }

  if (!wallet.address) {
    return (
      <button
        className="btn btn-primary"
        onClick={wallet.connect}
        disabled={wallet.connecting}
        aria-label="Connect wallet"
      >
        <Wallet size={16} aria-hidden="true" />
        {wallet.connecting ? 'Connecting' : 'Connect wallet'}
      </button>
    );
  }

  const onCopy = async () => {
    const ok = await copyText(wallet.address ?? '');
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        className="chip"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label="Wallet menu"
      >
        <span
          aria-hidden="true"
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: wallet.onChain ? 'var(--ok)' : 'var(--bronze)',
          }}
        />
        <span className="mono" style={{ fontSize: '0.82rem' }}>
          {shortAddr(wallet.address)}
        </span>
        <ChevronDown size={14} aria-hidden="true" />
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="stone"
            style={{
              position: 'absolute',
              right: 0,
              top: 'calc(100% + 8px)',
              width: 268,
              zIndex: 60,
              padding: '0.9rem',
              display: 'grid',
              gap: '0.7rem',
              boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
            }}
          >
            <div>
              <div className="micro-label" style={{ marginBottom: 4 }}>
                Address
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="mono" style={{ fontSize: '0.74rem', wordBreak: 'break-all' }}>
                  {wallet.address}
                </span>
                <button onClick={onCopy} aria-label="Copy address" style={{ color: 'var(--accent)', flexShrink: 0 }}>
                  {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                </button>
              </div>
              {copied ? (
                <div style={{ color: 'var(--ok)', fontSize: '0.72rem', marginTop: 2 }}>Copied</div>
              ) : null}
            </div>
            <div className="hairline" />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
              <span style={{ color: 'var(--muted)' }}>Balance</span>
              <span className="mono">{wallet.balance ?? '0'} GEN</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
              <span style={{ color: 'var(--muted)' }}>Network</span>
              <span style={{ color: wallet.onChain ? 'var(--ok)' : 'var(--bronze)' }}>
                {wallet.onChain ? 'Bradbury' : 'Wrong network'}
              </span>
            </div>
            <div className="hairline" />
            <button
              className="btn btn-ghost"
              onClick={() => {
                wallet.disconnect();
                setOpen(false);
              }}
              style={{ width: '100%' }}
            >
              Disconnect
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function Header({ wallet, arena }: HeaderProps) {
  return (
    <header
      style={{
        borderBottom: '1px solid var(--hairline-strong)',
        background: 'var(--surface)',
        boxShadow: 'var(--emboss)',
        position: 'relative',
        zIndex: 30,
      }}
    >
      {/* Top tier: carved wordmark */}
      <div className="shell" style={{ position: 'relative' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1.1rem 0 0.9rem',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <span className="badge badge-bronze" aria-hidden="true">
            <Crown size={12} />
            Throne of ideas
          </span>
          <div style={{ flex: '1 1 auto', textAlign: 'center', minWidth: 200 }}>
            <h1
              className="display"
              style={{
                fontSize: 'clamp(2rem, 6vw, 3.4rem)',
                letterSpacing: '0.32em',
                textIndent: '0.32em',
                lineHeight: 1,
              }}
            >
              USURP
            </h1>
          </div>
          <div style={{ flexShrink: 0 }}>
            <WalletChip wallet={wallet} />
          </div>
        </div>
        <div className="chisel-rule" />
      </div>

      {/* Bottom tier: live reign status */}
      <div className="shell">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1.25rem',
            flexWrap: 'wrap',
            padding: '0.7rem 0',
            color: 'var(--muted)',
            fontSize: '0.82rem',
          }}
        >
          {arena ? (
            <>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Crown size={14} color="var(--bronze)" aria-hidden="true" />
                Ruler
                <span className="mono" style={{ color: 'var(--marble)' }}>
                  {shortAddr(arena.holder)}
                </span>
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Shield size={14} color="var(--accent)" aria-hidden="true" />
                {arena.defenses} held
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Crown size={14} aria-hidden="true" />
                {ordinal(arena.reign_index)} reign
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Flame size={14} color="var(--danger)" aria-hidden="true" />
                {arena.lineage.length} toppled
              </span>
            </>
          ) : (
            <span>No throne selected yet.</span>
          )}
        </div>
      </div>
    </header>
  );
}
