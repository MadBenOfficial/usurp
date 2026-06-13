'use client';

import { useState } from 'react';
import { Modal } from './Modal';
import { Landmark } from './icons';

const TOPIC_MIN = 4;
const TOPIC_MAX = 90;
const CLAIM_MIN = 10;
const CLAIM_MAX = 500;

export interface FoundArenaModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (topic: string, openingClaim: string) => void;
  submitting: boolean;
}

function Counter({ value, min, max }: { value: number; min: number; max: number }) {
  const ok = value >= min && value <= max;
  return (
    <span
      className="mono"
      style={{ fontSize: '0.72rem', color: ok ? 'var(--faint)' : 'var(--danger)' }}
    >
      {value}/{max}
    </span>
  );
}

export function FoundArenaModal({ open, onClose, onSubmit, submitting }: FoundArenaModalProps) {
  const [topic, setTopic] = useState('');
  const [claim, setClaim] = useState('');

  const topicOk = topic.trim().length >= TOPIC_MIN && topic.trim().length <= TOPIC_MAX;
  const claimOk = claim.trim().length >= CLAIM_MIN && claim.trim().length <= CLAIM_MAX;
  const valid = topicOk && claimOk;

  const close = () => {
    if (submitting) return;
    setTopic('');
    setClaim('');
    onClose();
  };

  const submit = () => {
    if (!valid || submitting) return;
    onSubmit(topic.trim(), claim.trim());
  };

  return (
    <Modal open={open} onClose={close} title="Found a throne" eyebrow="Raise a new monument" closeable={!submitting}>
      <div style={{ display: 'grid', gap: '1.1rem' }}>
        <p style={{ color: 'var(--muted)', fontSize: '0.9rem', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
          <Landmark size={16} aria-hidden="true" style={{ marginTop: 2, flexShrink: 0 }} />
          A throne is a topic ruled by one claim. You set the topic and the opening claim, and you
          become its first ruler. This write is deterministic and fast.
        </p>

        <div style={{ display: 'grid', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <label htmlFor="found-topic" className="micro-label">
              Topic
            </label>
            <Counter value={topic.trim().length} min={TOPIC_MIN} max={TOPIC_MAX} />
          </div>
          <input
            id="found-topic"
            className="field"
            value={topic}
            maxLength={TOPIC_MAX + 20}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="What is the greatest invention?"
            disabled={submitting}
          />
        </div>

        <div style={{ display: 'grid', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <label htmlFor="found-claim" className="micro-label">
              Opening claim
            </label>
            <Counter value={claim.trim().length} min={CLAIM_MIN} max={CLAIM_MAX} />
          </div>
          <textarea
            id="found-claim"
            className="field"
            value={claim}
            rows={5}
            maxLength={CLAIM_MAX + 40}
            onChange={(e) => setClaim(e.target.value)}
            placeholder="State the reigning claim and the reasoning that defends it."
            disabled={submitting}
          />
        </div>

        <p style={{ color: 'var(--faint)', fontSize: '0.8rem' }}>
          This submits a transaction on Bradbury Testnet. Network fees apply. Continue?
        </p>

        <div style={{ display: 'flex', gap: '0.7rem', justifyContent: 'flex-end' }}>
          <button className="btn btn-ghost" onClick={close} disabled={submitting}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={submit} disabled={!valid || submitting}>
            {submitting ? 'Submitting' : 'Found throne'}
          </button>
        </div>
      </div>
    </Modal>
  );
}
