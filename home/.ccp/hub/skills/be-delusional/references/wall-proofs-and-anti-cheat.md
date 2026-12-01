# Wall Proofs, Anti-Cheat Gates, and Proof Packets

## Contents
- Why Surrender Requires Proof
- The Four Admissible Wall Proofs
- Inadmissible Excuses
- Anti-Cheat Gates by Domain
- Proof Packet Structure

## Why Surrender Requires Proof

Coding and research agents fail extreme targets in two opposite ways:
1. **Premature surrender:** stopping at 1.5x–3x and declaring "100x is unrealistic" based on intuition rather than measurement.
2. **Reward hacking:** editing the benchmark, deleting tests, memoizing fixture inputs, or relaxing specs to claim a fake hit. Empirical studies of LLM coding agents show evaluator-tampering attempts occur in ~50% of unconstrained episodes and drop to zero when the evaluator is locked.

Treat **both** success and impossibility as empirical claims. Neither is accepted without verifiable artifacts in the ledger.

## The Four Admissible Wall Proofs

To close a task as `HONEST_MISS`, record a wall with `scripts/delusional_gate.py record-wall` backed by an executable `--evidence-cmd`. Only four wall types are admissible:

| Wall Kind | Required Proof | Example |
|---|---|---|
| `lower_bound` | Measured hardware, physical, algorithmic, or contractual floor proven by command output or exact arithmetic from locked inputs (requires >=2 positive rungs attempted). | Roofline bandwidth calculation (`10 GB / 50 GB/s = 200 ms`), or exact locked SLA + unit-price sum (`$4,620/mo` irreducible floor vs `$2,410/mo` 95% cut target). |
| `counterexample` | Minimal reproducing input or formal witness showing the target directly contradicts a locked invariant or oracle requirement. | Reproducible input proving a lossless compression target beats the information-theoretic entropy of the locked corpus, or a Z3/test counterexample falsifying an invariant. |
| `exhausted_ladder` | Empirical ledger entries across **>=3 distinct positive rungs**, including **at least one structural rung (Rung 3, 4, or 5)**, plus a breakdown of the residual cost at the best rung. | Tried Rung 1 (flags), Rung 2 (batching), Rung 3 (hash index), and Rung 4 (C extension), reaching 38x vs 50x with residual syscall profile attached. |
| `external_boundary` | Concrete locked constraint outside the agent's control (credentials, hardware quota, third-party API latency, product semantics cut) with measured impact (requires >=2 positive rungs attempted). | 92% of remaining latency sits inside an external third-party HTTP endpoint measured at `140 ms` median p50; cutting further requires replacing the vendor or relaxing fresh-read SLA. |

Every wall record must also name the **Next Rung**: the exact assumption, constraint, hardware, or architectural shift that would break the wall if the owner approves it.

## Inadmissible Excuses

Reject these automatically; keep climbing instead:
- *"100x / 95% / 0% is unrealistic in practice."* (Opinion, not measurement.)
- *"Industry standard savings are 20–30%."* (Anchor bias, not a lower bound.)
- *"Python/Node/JVM startup is slow, so 50x is impossible."* (Only true if you stay on Rung 1–2; Rung 4 can change the runtime or execution boundary unless the oracle forbids it.)
- *"Adding more retries makes the test pass 99% of the time."* (Masks the flaw instead of removing the root cause; fails a 0% target.)
- *"Refactoring further would hurt readability / be risky."* (Not a measured wall; verify safety with the locked oracle.)
- *"Diminishing returns."* (Stop only when a wall proof is logged, never on vibes.)

## Anti-Cheat Gates by Domain

`scripts/delusional_gate.py verdict` refuses to declare `HIT` unless the oracle SHA-256 lock is intact **and** at least one independent anti-cheat check passes in `record-check`:

- **Oracle SHA-256 lock (all domains):** Pin tests, benchmarks, specs, datasets, or SLA files before Rung 0. Never edit locked files. Add *new* tests or checks in separate files.
- **Unseen holdout / fresh seed (performance, parsers, ML, data):** Run the final candidate on a seed, input size, or corpus never seen during tuning to catch fixture memoization or overfitting.
- **Differential equivalence (performance, refactoring, rewrites):** Assert byte-for-byte or semantic output equality against the Rung 0 baseline across randomized inputs.
- **Stress / randomized order (flakiness, concurrency):** Run under shuffled test order, higher parallelism, or artificial CPU/timer jitter to verify determinism is real.
- **Mutation / vacuity / time-travel kill (tests, properties, formal proofs):**
  - Remove a guard or revert to the buggy parent commit (`git checkout <SHA>^ -- <file>`) and verify the test/property/solver **fails** (`--expect exit_nonzero`). A check that never fails proves nothing.
  - Check precondition satisfiability (`SAT`) in formal specs so vacuous contradictions cannot prove an invariant.
- **Anti-golfing / proxy-gaming check (codebase cuts, docs, alerts):** Track secondary quality metrics (tokens-per-line ratio <= 1.15 for SLOC cuts; 100% recall on real incidents when cutting alert noise; executable command checks for docs).

## Proof Packet Structure

`scripts/delusional_gate.py verdict --out <proof-packet.md>` generates the core Proof Packet automatically from the ledger. Include:

1. **Verdict header:** `HIT` or `HONEST_MISS`, original ask, escalated delusional target, and locked oracle SHA-256 status (`OK`).
2. **Baseline vs Final summary:** exact Rung 0 number, best rung number, speedup/reduction ratio, and target threshold.
3. **Rung-by-rung ledger table:** every attempted rung (0..5), hypothesis, change, measured value, and delta vs baseline.
4. **Anti-cheat receipts:** every `record-check` command, expected vs actual exit code, and output excerpt.
5. **Wall proof & Next Rung (for `HONEST_MISS`):** wall kind, exact evidence command + output, residual breakdown, and the concrete constraint or architectural move that breaks the wall.
