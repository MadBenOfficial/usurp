# Usurp

**An on-chain AI king-of-the-hill arena on GenLayer.**

Usurp turns ideas into thrones. Each arena has a topic and a single reigning claim held by its champion. A challenger writes a contender claim, and an injection-resistant AI warden judges the contender head-to-head against the reigning claim under validator consensus. The throne only changes hands when the challenger is decisively stronger; otherwise the champion holds. Every toppling is recorded in the arena's dynasty lineage, on-chain.

- Live dApp: https://madbenofficial.github.io/usurp/
- Contract (Bradbury Testnet): [`0x8af2d54cFBA45A827AB6c53cBd97C6eBFc6EcCfc`](https://explorer-bradbury.genlayer.com/address/0x8af2d54cFBA45A827AB6c53cBd97C6eBFc6EcCfc)

## Why GenLayer

Deciding which of two arguments is stronger is a subjective, language-level judgment, exactly the kind of call that should not be left to one party. Usurp puts it under consensus. The leader runs the warden prompt comparing the two claims and proposes USURP or HOLD with a margin; every validator independently re-runs the same comparison, and the transaction only lands when they agree on the verdict exactly and the margin within tolerance.

The design carries a hard-won consensus lesson: a naive "which claim wins" question makes validators disagree on near-ties and the transaction never settles. Usurp uses incumbent advantage instead, the warden answers USURP only when the challenger is decisively better, so debatable contests collapse to a stable HOLD that validators agree on. The equivalence principle is a custom validator via `gl.vm.run_nondet_unsafe`, never `strict_eq`. This consensus path was validated on StudioNet before deployment.

```
                  GenLayer Bradbury Testnet
+-------------------------------------------------------------+
|  Usurp (Intelligent Contract = the backend)                 |
|   storage: arenas (TreeMap, each: throne + dynasty lineage), |
|            arena_ids, ledger, counters                      |
|   found_arena()  -> deterministic, mints a throne           |
|   challenge()    -> AI head-to-head -> USURP or HOLD ->      |
|                     succession + lineage update             |
|   _duel(): leader_fn (exec_prompt) + validator_fn           |
|            (verdict exact, margin tolerance)                |
|   views: get_arenas / get_arena / get_ledger / get_stats    |
+-------------------------------------------------------------+
                         ^ reads (paged, 95s poll)
                         | writes (genlayer-js)
+-------------------------------------------------------------+
|  Static SPA (Next.js, GitHub Pages): carved-monument design |
+-------------------------------------------------------------+
```

## Contract methods

| Method | Kind | Signature |
| --- | --- | --- |
| `found_arena` | write | `(topic, opening_claim) -> arena_id` |
| `challenge` | write (AI) | `(arena_id, contender_claim)` rules USURP or HOLD |
| `get_arenas` | view | `(start) -> list` (newest first, page of 20) |
| `get_arena` | view | `(arena_id) -> dict` (throne plus dynasty lineage) |
| `get_ledger` | view | `(start) -> list` |
| `get_stats` | view | `() -> { arenas, challenges, usurps }` |

A deterministic backstop requires a minimum margin to usurp, so a fluke marginal win cannot topple a throne.

## Frontend

Next.js 14 (App Router, static export), TypeScript, Framer Motion, genlayer-js, lucide-react. Art direction: Carved monument (basalt and marble, verdigris and bronze, Cinzel inscriptional caps + Hanken Grotesk + Martian Mono, chiseled sharp edges, no gradients). A two-tier monument-plinth header, a single-focus lit throne pedestal over a drifting stone-dust canvas, and a descending dynasty lineage. The challenge is staged as a duel of two claims while validators deliberate, previewing the warden's draft ruling.

## Quick start

```bash
pip install genvm-linter
genvm-lint lint contracts/contract.py
gltest tests/integration/ -v -s --network studionet   # consensus test
cd frontend && npm install && npm run dev
```

No deposits, no custody. Users only pay network fees. Claim test GEN at https://testnet-faucet.genlayer.foundation/.

## License

MIT.
