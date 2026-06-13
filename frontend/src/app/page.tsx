'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Header } from '@/components/Header';
import { ArenaIndex } from '@/components/ArenaIndex';
import { ThronePedestal } from '@/components/ThronePedestal';
import { Lineage } from '@/components/Lineage';
import { Footer } from '@/components/Footer';
import { FoundArenaModal } from '@/components/FoundArenaModal';
import { ChallengeModal } from '@/components/ChallengeModal';
import { DuelOutcome } from '@/components/DuelStage';
import { ToastHost, dismissToast, pushToast } from '@/components/Toast';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState, DataErrorBoundary } from '@/components/ErrorState';
import { ThroneSkeleton } from '@/components/Skeleton';
import { useWallet } from '@/hooks/useWallet';
import { useContractData } from '@/hooks/useContractData';
import { useTransaction } from '@/hooks/useTransaction';
import {
  Arena,
  challengeThrone,
  fetchArena,
  foundArena,
} from '@/lib/contract';

export default function Page() {
  const wallet = useWallet();
  const data = useContractData();
  const tx = useTransaction();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [foundOpen, setFoundOpen] = useState(false);
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [outcome, setOutcome] = useState<DuelOutcome>(null);
  const [justChanged, setJustChanged] = useState(false);

  const lastSubmit = useRef<{ kind: 'found' | 'challenge'; topic?: string; claim?: string } | null>(
    null,
  );

  // Keep a valid selection as arenas load and change.
  useEffect(() => {
    if (data.arenas.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !data.arenas.some((a) => a.id === selectedId)) {
      setSelectedId(data.arenas[0].id);
    }
  }, [data.arenas, selectedId]);

  const selected: Arena | null = useMemo(
    () => data.arenas.find((a) => a.id === selectedId) ?? null,
    [data.arenas, selectedId],
  );

  const ensureReady = useCallback((): boolean => {
    if (!wallet.address) {
      pushToast({ kind: 'info', title: 'Connect your wallet to act on a throne' });
      wallet.connect();
      return false;
    }
    if (!wallet.onChain) {
      pushToast({
        kind: 'info',
        title: 'Switch to Bradbury Testnet',
        body: 'Your wallet is on a different network.',
      });
      return false;
    }
    return true;
  }, [wallet]);

  const openFound = useCallback(() => {
    if (!ensureReady()) return;
    setFoundOpen(true);
  }, [ensureReady]);

  const openChallenge = useCallback(() => {
    if (!selected) return;
    if (!ensureReady()) return;
    tx.reset();
    setOutcome(null);
    setChallengeOpen(true);
  }, [ensureReady, selected, tx]);

  // ---- found a throne ----
  const submitFound = useCallback(
    (topic: string, openingClaim: string) => {
      if (!wallet.address) return;
      lastSubmit.current = { kind: 'found', topic, claim: openingClaim };
      const loadingId = pushToast({ kind: 'loading', title: 'Founding the throne' });
      tx.run({
        account: wallet.address,
        send: (client) => foundArena(client, topic, openingClaim),
        onBusy: data.setBusy,
        onConfirmed: async (_status, _draft) => {
          dismissToast(loadingId);
          pushToast({
            kind: 'success',
            title: 'Throne founded',
            body: 'Your claim now reigns over a new topic.',
            txHash: tx.state.hash ?? undefined,
          });
          await data.refresh();
        },
      });
    },
    [wallet.address, tx, data],
  );

  // close found modal + reset once confirmed
  useEffect(() => {
    if (foundOpen && lastSubmit.current?.kind === 'found') {
      if (tx.state.phase === 'confirmed') {
        setFoundOpen(false);
        tx.reset();
      }
    }
  }, [tx.state.phase, foundOpen, tx]);

  // surface found errors as toast
  useEffect(() => {
    if (lastSubmit.current?.kind === 'found' && tx.state.phase === 'error') {
      pushToast({ kind: 'error', title: 'Could not found the throne', body: tx.state.error ?? '' });
    }
  }, [tx.state.phase, tx.state.error]);

  // ---- challenge the throne ----
  const submitChallenge = useCallback(
    (contenderClaim: string) => {
      if (!wallet.address || !selected) return;
      lastSubmit.current = { kind: 'challenge', claim: contenderClaim };
      const arenaId = selected.id;
      tx.run({
        account: wallet.address,
        send: (client) => challengeThrone(client, arenaId, contenderClaim),
        onBusy: data.setBusy,
        onConfirmed: async () => {
          // Read the authoritative arena to decide the true outcome.
          let result: DuelOutcome = 'HOLD';
          try {
            const fresh = await fetchArena(arenaId);
            result = fresh.last_winner === 'CHALLENGER' ? 'USURP' : 'HOLD';
          } catch {
            result = 'HOLD';
          }
          setOutcome(result);
          if (result === 'USURP') setJustChanged(true);
          pushToast({
            kind: 'success',
            title: result === 'USURP' ? 'The throne is usurped' : 'The throne holds',
            txHash: tx.state.hash ?? undefined,
          });
          await data.refresh();
        },
      });
    },
    [wallet.address, selected, tx, data],
  );

  const retryChallenge = useCallback(() => {
    const last = lastSubmit.current;
    if (last?.kind === 'challenge' && last.claim) {
      tx.reset();
      setOutcome(null);
      submitChallenge(last.claim);
    }
  }, [submitChallenge, tx]);

  const closeChallenge = useCallback(() => {
    setChallengeOpen(false);
    tx.reset();
    setOutcome(null);
    setTimeout(() => setJustChanged(false), 1200);
  }, [tx]);

  const showSkeleton = data.loading && data.arenas.length === 0 && !data.error;

  return (
    <>
      <Header wallet={wallet} arena={selected} />

      <main className="shell" style={{ padding: '1.5rem 1.25rem 0' }}>
        {data.stale ? (
          <div
            className="badge badge-bronze"
            style={{ marginBottom: '1rem' }}
            role="status"
          >
            Reconnecting to the network
          </div>
        ) : null}

        <DataErrorBoundary onRetry={data.refresh}>
          {data.error && data.arenas.length === 0 ? (
            <ErrorState message={data.error} onRetry={data.refresh} />
          ) : showSkeleton ? (
            <div className="layout-grid">
              <div className="stone" style={{ padding: '1rem', minHeight: 200 }} />
              <ThroneSkeleton />
            </div>
          ) : data.arenas.length === 0 ? (
            <EmptyState
              title="No thrones yet"
              body="Found the first throne. Pick a topic, set the opening claim, and you become its first ruler."
              action={
                <button className="btn btn-primary" onClick={openFound}>
                  Found the first throne
                </button>
              }
            />
          ) : (
            <div className="layout-grid">
              <aside>
                <ArenaIndex
                  arenas={data.arenas}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                  onFound={openFound}
                />
              </aside>
              <div style={{ display: 'grid', gap: '2rem', minWidth: 0 }}>
                {selected ? (
                  <>
                    <ThronePedestal
                      arena={selected}
                      onChallenge={openChallenge}
                      onFound={openFound}
                      justChanged={justChanged}
                    />
                    <Lineage arena={selected} />
                  </>
                ) : null}
              </div>
            </div>
          )}
        </DataErrorBoundary>
      </main>

      <Footer />

      <FoundArenaModal
        open={foundOpen}
        onClose={() => {
          if (tx.state.phase === 'wallet' || tx.state.phase === 'submitted') return;
          setFoundOpen(false);
        }}
        onSubmit={submitFound}
        submitting={
          lastSubmit.current?.kind === 'found' &&
          (tx.state.phase === 'wallet' ||
            tx.state.phase === 'submitted' ||
            tx.state.phase === 'consensus')
        }
      />

      <ChallengeModal
        open={challengeOpen}
        onClose={closeChallenge}
        arena={selected}
        tx={tx.state}
        outcome={outcome}
        onSubmit={submitChallenge}
        onRetry={retryChallenge}
      />

      <ToastHost />
    </>
  );
}
