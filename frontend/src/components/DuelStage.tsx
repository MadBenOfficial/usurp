'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Crown, Loader2, Shield, Swords } from './icons';
import { LeaderDraft } from '@/lib/contract';
import { TxPhase } from '@/hooks/useTransaction';

export type DuelOutcome = 'USURP' | 'HOLD' | null;

export interface DuelStageProps {
  phase: TxPhase;
  liveStatus: string;
  draft: LeaderDraft | null;
  holderClaim: string;
  contenderClaim: string;
  outcome: DuelOutcome;
  error: string | null;
  onClose: () => void;
  onRetry: () => void;
}

const STEPS: { key: string; label: string }[] = [
  { key: 'PROPOSING', label: 'Proposing' },
  { key: 'COMMITTING', label: 'Committing' },
  { key: 'REVEALING', label: 'Revealing' },
  { key: 'ACCEPTED', label: 'Ruled' },
];

function stepIndex(status: string): number {
  switch (status) {
    case 'PENDING':
    case 'PROPOSING':
      return 0;
    case 'COMMITTING':
      return 1;
    case 'REVEALING':
      return 2;
    case 'ACCEPTED':
    case 'FINALIZED':
      return 3;
    default:
      return 0;
  }
}

function Slab({
  side,
  claim,
  winner,
}: {
  side: 'holder' | 'contender';
  claim: string;
  winner: boolean | null;
}) {
  const isHolder = side === 'holder';
  const dim = winner === false;
  return (
    <motion.div
      animate={{
        opacity: dim ? 0.4 : 1,
        scale: winner ? 1.02 : 1,
        borderColor: winner ? 'var(--accent)' : 'var(--hairline-strong)',
      }}
      className="stone"
      style={{
        flex: 1,
        minWidth: 0,
        padding: '1rem',
        display: 'grid',
        gap: 8,
        alignContent: 'start',
      }}
    >
      <span
        className="badge"
        style={{
          color: isHolder ? 'var(--bronze)' : 'var(--accent)',
          borderColor: isHolder ? 'var(--bronze-dim)' : 'var(--accent-dim)',
          width: 'fit-content',
        }}
      >
        {isHolder ? <Crown size={11} aria-hidden="true" /> : <Swords size={11} aria-hidden="true" />}
        {isHolder ? 'Holder' : 'Challenger'}
      </span>
      <p style={{ fontSize: '0.9rem', color: 'var(--marble)' }}>{claim}</p>
    </motion.div>
  );
}

export function DuelStage({
  phase,
  liveStatus,
  draft,
  holderClaim,
  contenderClaim,
  outcome,
  error,
  onClose,
  onRetry,
}: DuelStageProps) {
  const idx = stepIndex(liveStatus);
  const isTimeout = liveStatus === 'LEADER_TIMEOUT' || liveStatus === 'VALIDATORS_TIMEOUT';
  const settled = phase === 'confirmed' && outcome !== null;
  const holderWon = settled ? outcome === 'HOLD' : null;
  const contenderWon = settled ? outcome === 'USURP' : null;

  return (
    <div style={{ display: 'grid', gap: '1.2rem' }}>
      {/* opposing slabs */}
      <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'stretch', position: 'relative' }}>
        <Slab side="holder" claim={holderClaim} winner={holderWon} />
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--faint)',
          }}
          aria-hidden="true"
        >
          <Swords size={20} />
        </div>
        <Slab side="contender" claim={contenderClaim} winner={contenderWon} />
      </div>

      {/* progress rail */}
      {phase !== 'error' && !settled ? (
        <div style={{ display: 'grid', gap: '0.7rem' }}>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            {STEPS.map((s, i) => (
              <div key={s.key} style={{ flex: 1, display: 'grid', gap: 5 }}>
                <div
                  style={{
                    height: 4,
                    borderRadius: 2,
                    background: i <= idx ? 'var(--accent)' : 'var(--surface-2)',
                    boxShadow: 'var(--engrave)',
                    transition: 'background 0.4s ease',
                  }}
                />
                <span
                  className="micro-label"
                  style={{
                    fontSize: '0.58rem',
                    color: i <= idx ? 'var(--accent)' : 'var(--faint)',
                  }}
                >
                  {s.label}
                </span>
              </div>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              color: 'var(--muted)',
              fontSize: '0.86rem',
            }}
          >
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, ease: 'linear', duration: 1.2 }}
              style={{ display: 'inline-flex', color: 'var(--accent)' }}
            >
              <Loader2 size={16} aria-hidden="true" />
            </motion.span>
            {phase === 'wallet'
              ? 'Confirm the challenge in your wallet'
              : isTimeout
                ? 'The wardens deliberate, the leader rotates'
                : 'The wardens weigh both claims under consensus'}
          </div>

          {/* leader draft peek */}
          <AnimatePresence>
            {draft ? (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="stone"
                style={{
                  padding: '0.7rem 0.9rem',
                  borderColor: 'var(--bronze-dim)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  flexWrap: 'wrap',
                }}
              >
                <span className="micro-label" style={{ color: 'var(--bronze)' }}>
                  Draft ruling
                </span>
                <span className="mono" style={{ fontSize: '0.82rem' }}>
                  {draft.verdict}
                  {typeof draft.margin === 'number' ? `, margin ${draft.margin}` : ''}
                </span>
                {draft.note ? (
                  <span style={{ color: 'var(--muted)', fontSize: '0.8rem', width: '100%' }}>
                    {draft.note}
                  </span>
                ) : null}
                <span style={{ color: 'var(--faint)', fontSize: '0.72rem', width: '100%' }}>
                  A draft from the leader while validators seal the ruling. Not yet final.
                </span>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      ) : null}

      {/* settled reveal */}
      {settled ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 18 }}
          style={{ display: 'grid', justifyItems: 'center', gap: '0.8rem', textAlign: 'center' }}
        >
          {outcome === 'USURP' ? (
            <>
              <span className="stamp stamp-usurp">Usurped</span>
              <p style={{ color: 'var(--marble)', fontSize: '0.95rem' }}>
                The challenger topples the holder. The throne changes hands and the dynasty grows.
              </p>
            </>
          ) : (
            <>
              <span className="stamp stamp-repelled">Repelled</span>
              <p style={{ color: 'var(--marble)', fontSize: '0.95rem' }}>
                The holder stands. The challenge was not decisive enough to take the throne.
              </p>
            </>
          )}
          {draft?.note ? (
            <p style={{ color: 'var(--muted)', fontSize: '0.85rem', maxWidth: 420 }}>{draft.note}</p>
          ) : null}
          <button className="btn btn-primary" onClick={onClose} style={{ marginTop: 4 }}>
            Return to the throne
          </button>
        </motion.div>
      ) : null}

      {/* error */}
      {phase === 'error' ? (
        <div
          className="stone"
          role="alert"
          style={{
            padding: '1rem',
            borderColor: 'rgba(217,107,107,0.35)',
            display: 'grid',
            gap: 10,
            justifyItems: 'center',
            textAlign: 'center',
          }}
        >
          <span style={{ color: 'var(--danger)' }}>
            <AlertTriangle size={26} aria-hidden="true" />
          </span>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>{error}</p>
          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button className="btn btn-ghost" onClick={onClose}>
              Close
            </button>
            <button className="btn btn-primary" onClick={onRetry}>
              <Shield size={15} aria-hidden="true" />
              Try again
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
