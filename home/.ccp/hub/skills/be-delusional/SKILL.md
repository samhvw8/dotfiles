---
name: be-delusional
description: "Push any measurable ask to its 10x-100x or zero-defect extreme with locked empirical oracles, a 5-rung approach ladder, and a strict proof-of-wall rule that blocks early surrender. Use when the user asks to be delusional, go crazy, aim absurdly high, achieve an extreme target (100x faster, cut 90%, 0% flaky, zero crashes, delete half, prove every invariant, kill a whole bug class), or push past an 'impossible' ceiling on code or non-code work (performance, reliability, security, size, cost, data, docs, ops). For reframing a vague strategy or rewriting a prompt across conceptual axes without execution, use ambition. Not for trivial one-line edits or subjective taste work with no measurable oracle."
---

# Be Delusional

Turn any measurable ask into its 10x–100x or zero-defect version, lock the oracle before editing, climb past timid plateaus, and never surrender without empirical proof of a wall.

## Core Rules

1. **Aim absurdly high first.** Escalate the ask before judging feasibility. Turn "faster" into "50x–100x faster", "fix this bug" into "kill the whole bug class", "reduce flakes" into "0% flaky", and "save money" into "cut cost 90%". Read `references/ladder-and-inversion.md` for domain escalation patterns.
2. **Lock the oracle before work starts.** Define the metric, target, and external verifier first. Run `scripts/delusional_gate.py init` to SHA-256 lock all oracle, spec, test, or dataset files. Measure Rung 0 (baseline) with `scripts/delusional_gate.py measure`. Locking stops goalposts from moving after you see early numbers.
3. **Require evidence for every claim.** Back every win, bottleneck, and limit with a command output, measurement, counterexample, or formal proof logged in the ledger. Never cite guesses, prose estimates, or "best practice" as evidence.
4. **Never surrender early.** Treat "impossible", "only 2x is feasible", or "diminishing returns" as a claim that needs the same empirical proof as success. When a cheap tweak stalls, keep climbing the ladder. Stop on a miss only after recording a proven wall via `scripts/delusional_gate.py record-wall`. Read `references/wall-proofs-and-anti-cheat.md` for admissible wall proofs.
5. **Prove you did not game the oracle.** Never edit, weaken, or special-case a locked oracle. Run at least one independent check (`scripts/delusional_gate.py record-check`) on unseen inputs, randomized order, adversarial fuzzing, or guard-removal mutations.
6. **Respect the owner's boundary.** Never make a commitment the owner did not ask for (a contract, a reserved or prepaid purchase, a vendor or language switch, a relaxed requirement): measure it, then present it as an owner decision. Never put an assumption you could not verify (a host file, an env var, a path, a tool or language version newer than the project declares) into a command or a deliverable: make it conditional, or list it under "Not verified".

## Execution Workflow

### Step 1: Escalate and lock
- State the user's ask and the escalated delusional target as a concrete number.
- Identify the external verifier (test suite, benchmark harness, fuzzer, billing calculator, doc/data checker) and its files.
- Initialize the ledger and lock oracle files:
  ```bash
  python3 scripts/delusional_gate.py init \
    --ledger <ledger.json> --ask "<ask>" --delusional-target "<target>" \
    --metric <name> --unit <unit> --direction <lower|higher> \
    [--target-value N | --target-factor N | --target-cut-pct N] \
    --oracle <file1> [<file2> ...]
  ```
- Measure the untouched baseline as Rung 0:
  ```bash
  python3 scripts/delusional_gate.py measure \
    --ledger <ledger.json> --rung 0 --label baseline \
    --mode <time_ms|json_value|fail_rate|pass_rate> --cmd "<verifier cmd>"
  ```

### Step 2: Climb the 5-rung ladder
- Diagnose the dominant cost or failure mode from raw profiles, logs, traces, or data before editing.
- Climb in order, logging each meaningful rung with `scripts/delusional_gate.py measure`:
  1. **Rung 1 — Trim waste:** remove dead work, obvious bottlenecks, idle resources, or bad defaults.
  2. **Rung 2 — Eliminate redundant work:** batch, cache across real workloads, deduplicate, skip unnecessary I/O or parsing.
  3. **Rung 3 — Change the algorithm or protocol:** replace O(n^2) scans, polling/sleeps, naive schedules, or bloated abstractions.
  4. **Rung 4 — Change the representation or execution model:** switch data layout, language/runtime boundary, storage tier, or architecture.
  5. **Rung 5 — Invert the problem:** ask "What must be true for this target to become trivial?" and remove the assumption that creates the cost.
- Consult `references/ladder-and-inversion.md` when a rung stalls.
- Consult `references/playbooks.md` for compact patterns on speedups, codebase cuts, bug-history properties, invariant proofs, cost cuts, and non-code audits.

### Step 3: Verify anti-cheat gates
- Run `scripts/delusional_gate.py verify-lock --ledger <ledger.json>` to confirm every oracle file still matches its initial SHA-256.
- Run at least one independent anti-cheat check via `scripts/delusional_gate.py record-check` (unseen seed, stress load, mutation kill test, or differential equivalence).
- Fix any discrepancy before claiming a hit.

### Step 4: Declare Hit or Honest Miss
- If the target is met and anti-cheat checks pass, run:
  ```bash
  python3 scripts/delusional_gate.py verdict --ledger <ledger.json> --out <proof-packet.md>
  ```
- If the target is not met, do not stop until you prove a wall with `scripts/delusional_gate.py record-wall` (physical/math lower bound, minimal counterexample, exhausted >=3-rung ladder with Rung 3+, or hard external boundary). Then run `verdict`.
- Present the Proof Packet: target vs achieved, rung-by-rung measured table, anti-cheat receipts, oracle SHA-256 verification, and—on an honest miss—the measured wall plus the exact next rung that would break it.

## References

- `references/ladder-and-inversion.md`: 5-rung climb examples, inversion prompts, and domain escalation table (code and non-code).
- `references/wall-proofs-and-anti-cheat.md`: Admissible wall proofs, inadmissible excuses, anti-cheat gates, and Proof Packet structure.
- `references/playbooks.md`: Compact optional playbooks for classic code and non-code delusional asks.
- `scripts/delusional_gate.py`: Zero-dependency Python 3 CLI for SHA-256 oracle locking, metric collection, anti-cheat logging, wall-proof enforcement, and Proof Packet generation (run it; read `--help` when needed).
