'use client';

import { useEffect, useState } from 'react';
import { Modal } from './Modal';
import { DuelOutcome, DuelStage } from './DuelStage';
import { Swords } from './icons';
import { Arena } from '@/lib/contract';
import { TxState } from '@/hooks/useTransaction';

const CLAIM_MIN = 10;
const CLAIM_MAX = 500;

export interface ChallengeModalProps {
  open: boolean;
  onClose: () => void;
  arena: Arena | null;
  tx: TxState;
  outcome: DuelOutcome;
  onSubmit: (contenderClaim: string) => void;
  onRetry: () => void;
}

export function ChallengeModal({
  open,
  onClose,
  arena,
  tx,
  outcome,
  onSubmit,
  onRetry,
}: ChallengeModalProps) {
  const [claim, setClaim] = useState('');
  const [pendingClaim, setPendingClaim] = useState('');

  useEffect(() => {
    if (open && tx.phase === 'idle') {
      setClaim('');
      setPendingClaim('');
    }
  }, [open, tx.phase]);

  if (!arena) return null;

  const len = claim.trim().length;
  const valid = len >= CLAIM_MIN && len <= CLAIM_MAX;
  const inFlight = tx.phase !== 'idle';
  const locked = inFlight && tx.phase !== 'confirmed' && tx.phase !== 'error';

  const submit = () => {
    if (!valid || inFlight) return;
    setPendingClaim(claim.trim());
    onSubmit(claim.trim());
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={inFlight ? 'The duel' : 'Challenge the throne'}
      eyebrow={arena.topic}
      closeable={!locked}
    >
      {!inFlight ? (
        <div style={{ display: 'grid', gap: '1.1rem' }}>
          <div className="stone" style={{ padding: '0.85rem 1rem', borderColor: 'var(--bronze-dim)' }}>
            <span className="micro-label" style={{ color: 'var(--bronze)' }}>
              Reigning claim
            </span>
            <p style={{ marginTop: 6, fontSize: '0.9rem', color: 'var(--marble)' }}>{arena.claim}</p>
          </div>

          <div style={{ display: 'grid', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <label htmlFor="contender-claim" className="micro-label">
                Your contending claim
              </label>
              <span
                className="mono"
                style={{ fontSize: '0.72rem', color: valid || len === 0 ? 'var(--faint)' : 'var(--danger)' }}
              >
                {len}/{CLAIM_MAX}
              </span>
            </div>
            <textarea
              id="contender-claim"
              className="field"
              rows={5}
              value={claim}
              maxLength={CLAIM_MAX + 40}
              onChange={(e) => setClaim(e.target.value)}
              placeholder="Make the decisive case that unseats the reigning claim."
            />
          </div>

          <p style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>
            AI consensus weighs both claims. The holder keeps the throne unless your claim is
            clearly more persuasive. This ruling can take a few minutes.
          </p>
          <p style={{ color: 'var(--faint)', fontSize: '0.8rem' }}>
            This submits a transaction on Bradbury Testnet. Network fees apply. Continue?
          </p>

          <div style={{ display: 'flex', gap: '0.7rem', justifyContent: 'flex-end' }}>
            <button className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={submit} disabled={!valid}>
              <Swords size={16} aria-hidden="true" />
              Mount the challenge
            </button>
          </div>
        </div>
      ) : (
        <DuelStage
          phase={tx.phase}
          liveStatus={tx.liveStatus}
          draft={tx.draft}
          holderClaim={arena.claim}
          contenderClaim={pendingClaim}
          outcome={outcome}
          error={tx.error}
          onClose={onClose}
          onRetry={onRetry}
        />
      )}
    </Modal>
  );
}
