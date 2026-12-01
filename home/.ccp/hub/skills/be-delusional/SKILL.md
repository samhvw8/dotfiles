---
name: be-delusional
description: "Push any measurable ask to its 10x-100x or zero-defect extreme with locked empirical oracles, a 5-rung approach ladder, boundary/commitment discipline, and a strict proof-of-wall rule that blocks early surrender. Use when the user asks to be delusional, go crazy, aim absurdly high, achieve an extreme target (100x faster, cut 90%, 0% flaky, zero crashes, delete half, prove every invariant, kill a whole bug class), or push past an 'impossible' ceiling on code or non-code work (performance, reliability, security, size, cost, data, docs, ops). Invoked with no concrete task, it first proposes candidate targets and waits for the user to pick. For reframing a vague strategy or rewriting a prompt without execution, use ambition. Not for trivial edits or subjective taste work with no measurable oracle."
---

# Be Delusional

Turn any measurable ask into its 10x–100x or zero-defect extreme, lock the oracle before editing, climb past timid plateaus, respect owner boundaries, and never surrender without empirical proof of a wall.

All mechanics run through `scripts/dl.py` (Python 3 stdlib, no git needed; default ledger `.delusional/ledger.json`, `--help` on any command).

## Core Rules

1. **Aim absurdly high first.** Escalate before judging feasibility: "faster" -> "50x–100x faster", "fix a bug" -> "kill the whole bug class", "fewer flakes" -> "0% flaky over 50+ runs", "save money" -> "cut 90%". Keep the user's ask as a hard floor (`--ask-factor`/`--ask-cut-pct`/`--ask-value`); never shrink below it.
2. **Lock the oracle and check declared versions first.** Define the user's metric, target, and external verifier before editing. Run `dl.py init` to SHA-256 lock all oracle/spec/test/data files and inspect declared runtime/tool versions; measure Rung 0 (`dl.py measure`), which pins the metric command and mode. For "all/every" asks, enumerate every item from the source (never sample by keyword grep) and lock the inventory file.
3. **Require runnable evidence for every claim.** Back every win, bottleneck, and floor with logged command outputs. Never guess, extrapolate, or claim "faster" from one run.
4. **Never surrender early.** Reject "impossible", "unrealistic", or "diminishing returns" without a gated wall (`dl.py record-wall`). Never stop on Rungs 1–2 when the gap is >3x.
5. **Prove you did not game the oracle.** Never edit, weaken, or special-case a locked file; add new checks in separate files. Run >=1 fresh independent check (`dl.py record-check`) after your best measurement (exhaustive when the space is small, else differential/holdout + mutation/stress).
6. **Respect boundaries, versions, surface, and verifiability.**
   - **Smallest surface:** prefer tests, fixtures, or config over production code; do not edit production code when a test-only or config-only change meets the ask.
   - **Declared versions:** never use a tool, syntax, or language version newer than the project declares (`dl.py init` prints detected constraints).
   - **No unverified assumptions:** never put an unverified host file, path, env var, service, or flag into a command or deliverable; test in a clean env, guard it conditionally, or list it via `--unverified`.
   - **No unasked commitments or silent boundary jumps:** exhaust in-boundary rungs first. Never apply an ungranted commitment (contract, reserved/prepaid purchase, relaxed SLA) or boundary switch (new language, dependency, runtime, vendor, architecture). **Absent owner:** keep only in-boundary verified changes, measure the bold option separately (reverted), and log it with `dl.py record-decision --status pending_owner`.

## Execution Workflow

### Step 0: No concrete ask? Scout, propose, and wait
Run this step when the skill is invoked with no task, or with one that names no metric ("be delusional on this repo"). A concrete measurable ask skips it.
- Look read-only (code, tests, CI, data, bills, docs, recent history) and measure what is cheap to measure. Change no project file.
- Propose 3-5 targets that differ in kind (speed, reliability, correctness, size, cost, docs/ops), as a table: the current number (measured, or "not measured"), the delusional target, the oracle that would judge it, effort and risk, and any boundary it may cross.
- Recommend one and say why. Then stop and wait for the owner to pick or redirect; never self-select, even when the owner is absent.

### Step 1: Escalate, lock, and measure Rung 0
- State the ask, the escalated delusional target, and the user's metric.
- Lock oracle files and snapshot baseline:
  ```bash
  python3 <skill>/scripts/dl.py init --ask "<ask>" --delusional-target "<target>" \
    --metric <name> --unit <unit> --direction <lower|higher> \
    [--target-value N | --target-factor N | --target-cut-pct N] \
    [--ask-value N | --ask-factor N | --ask-cut-pct N] [--unbroken-cmd "<tests>"] \
    --oracle <file_or_dir> [...]
  ```
- Measure untouched Rung 0 (pins `--mode` and `--cmd` for Rungs 1–5):
  ```bash
  python3 <skill>/scripts/dl.py measure --rung 0 --label baseline \
    --mode <time_ms|json_value|last_number|fail_rate|pass_rate> --cmd "<verifier cmd>"
  ```

### Step 2: Climb the 5-rung ladder
- Profile or decompose costs from raw data before editing, and again after each big win.
- Climb in order, calling `dl.py measure --rung N --label <lbl> --change "<what>"` (reuses pinned command; revert changes that regress; use `--correctness-fix` only when fixing a proven bug that costs speed):
  1. **Rung 1 — Trim waste:** dead work, idle resources, eager setup, bad defaults.
  2. **Rung 2 — Eliminate redundant work:** batch, dedupe, lazy load, cache across real workloads.
  3. **Rung 3 — Change algorithm/protocol:** replace O(n^2) scans, sleeps/polling, static schedules.
  4. **Rung 4 — Change representation/execution:** data layout, index, storage tier, compiled path (ask/log boundary if crossing language/dependency/runtime).
  5. **Rung 5 — Invert the problem:** remove the assumption that creates the cost (precompute, prove statically, eliminate runtime work).
- Read `references/ladder-and-inversion.md` on stalls; `references/playbooks.md` for compact domain harnesses.

### Step 3: Verify anti-cheat gates and deliver verdict
- Run >=1 fresh check after your best measurement: `dl.py record-check --kind <unseen_holdout|differential|mutation|stress|regression|exhaustive|counterexample|census|formal> --label <lbl> --cmd "<cmd>" [--expect exit_nonzero] [--proof L1|L2|L3|REFUTED]`.
- On a miss, prove a wall before stopping (`dl.py record-wall --kind <lower_bound|counterexample|exhausted_ladder|external_boundary|needs_owner> ...`, see `references/wall-proofs-and-anti-cheat.md`), or use `verdict --budget-stop` only if out of time (never claim "impossible" on a budget stop).
- Run `dl.py verdict [--blind-spot "<gap>"] [--unverified "<item>"] [--out <path>]`. Put the printed verdict line first, followed by the Proof Packet (baseline vs best, ledger, checks, change surface, owner decisions, not-verified list, and wall/next-rung if partial).

## References
- `references/ladder-and-inversion.md`: Escalation table, 5-rung climb, inversion prompts, surface & boundary rules.
- `references/wall-proofs-and-anti-cheat.md`: Five admissible walls, anti-cheat & proof levels, clean-env/mutation checks, absent-owner protocol.
- `references/playbooks.md`: Compact starting harnesses for code and non-code archetypes.
