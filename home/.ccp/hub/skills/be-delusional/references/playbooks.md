# Optional Domain Playbooks

## Contents
- Code: 100x Speedup
- Code: Delete Half the Codebase
- Code: Turn Every Historical Bug into a Property Test
- Code: Prove or Falsify All Implicit Invariants
- Non-Code: Cut Cloud or Infra Bill 90%+
- Non-Code: Zero-Drift Executable Docs
- Non-Code: Cut Ops Alert Noise 95% with 100% Incident Recall

These short playbooks show how the universal `be-delusional` loop specializes to common asks. Always run the core workflow in `SKILL.md` through `scripts/delusional_gate.py`.

## Code: 100x Speedup
- **Oracle:** Lock the benchmark script and a differential equivalence checker comparing outputs against the unmodified baseline. Use `--mode json_value` for in-process microbenchmarks so interpreter startup does not mask function speed; use `--mode time_ms` for end-to-end CLI startup.
- **Climb:** Profile first (`cProfile`, `py-spy`, `perf`, `hyperfine`). Rung 1–2: remove dead work, lazy imports, caching across real workloads. Rung 3: algorithmic rewrite (hash join, linear scan, batching). Rung 4: representation or language boundary (packed arrays, SQLite/mmap, compiled C/Rust binary or extension). Rung 5: precompute or eliminate the work.
- **Anti-cheat:** `record-check --kind unseen_holdout` with a fresh random seed + differential equivalence check against baseline output.
- **Wall:** Roofline calculation (memory/disk/network bytes divided by measured bandwidth) or exhausted >=3 rungs with profile breakdown.

## Code: Delete Half the Codebase
- **Oracle:** Lock every existing test file via SHA-256 so deletion can never remove or weaken tests. Measure non-blank, non-comment production SLOC and tokens-per-line ratio (`<= 1.15x` baseline blocks code-golfing).
- **Climb:** Map dynamic roots first (registries, decorators, reflection, CLI entry points) so static dead-code tools (`vulture`, `knip`, `go deadcode`) do not delete live plugins. Rung 1: remove dead modules/files. Rung 2: collapse redundant wrappers and deprecated paths. Rung 3: unify duplicate implementations into one clean data-driven engine. Rung 4: replace hand-rolled boilerplate with stdlib/declarative tables.
- **Anti-cheat:** `record-check --kind regression` on full locked suite + new characterization tests for uncovered dynamic roots + token-density check.
- **Wall:** Exhausted behavior-preserving cuts; list Tier 5 product-feature cuts as the Next Rung.

## Code: Turn Every Historical Bug into a Property Test
- **Oracle:** Lock the mined bug-commit inventory (`git log` bug-fix commits in scope) and target `100%` accounting (every commit either covered by a kill-verified property or explicitly excluded with reason, e.g., doc typo).
- **Climb:** Cluster bugs into general property classes (round-trip, conservation/sum, idempotency, monotonicity, commutativity, oracle equivalence, no-crash bounds) rather than 1-to-1 hardcoded inputs. Write generative tests (`Hypothesis`, `fast-check`, `proptest`, `rapid`).
- **Anti-cheat:** Time-travel falsification via `record-check --kind mutation --expect exit_nonzero`: restore the buggy parent file (`git checkout <SHA>^ -- <prod-file>`), confirm the new property **fails** with a shrunk counterexample, then restore `HEAD` and confirm it passes.
- **Wall:** Commits with non-deterministic external side effects or purely cosmetic changes (documented explicitly in ledger).

## Code: Prove or Falsify All Implicit Invariants
- **Oracle:** Write the formal invariant catalog (`invariants.md` / JSON) with `file:line@commit` anchors **before** running any solver, and SHA-256 lock it with `delusional_gate.py init`.
- **Climb:** Classify each invariant and pick the strongest verifier available (Z3/SMT, Kani/CBMC, Quint/TLA+, Dafny, or exhaustive bounded check). Record explicit guarantee tiers: Tier A (unbounded deductive), Tier B (bounded/symbolic), Tier C (falsification/fuzzing).
- **Anti-cheat:** For every `PROVED` invariant, run two `record-check` gates: (1) **vacuity check** (preconditions are `SAT`), and (2) **guard-removal mutation** (`--expect exit_nonzero`, removing the code guard must trigger a counterexample). For every `FALSIFIED` invariant, reproduce the counterexample directly on real code.
- **Wall:** Solver `TIMEOUT` / undecidable non-linear arithmetic, with exact solver configuration and bounded proof tier recorded.

## Non-Code: Cut Cloud or Infra Bill 90%+
- **Oracle:** Lock the billing dataset, workload traffic profile, unit price sheet, and mandatory SLA/compliance rules file, plus a deterministic cost-and-SLA evaluator script (`--mode json_value --json-metric monthly_usd`).
- **Climb:** Rung 1: kill idle envs and rightsize over-provisioned nodes. Rung 2: compress/tier cold storage, remove redundant observability/egress hairpinning. Rung 3: autoscaling, spot/preemptible pools, batching. Rung 4: architecture/vendor shift (edge cache, embedded/self-hosted DB, zero-egress object storage). Rung 5: invert which SLA or topology drives the irreducible floor.
- **Anti-cheat:** `record-check --kind stress` verifying peak-traffic headroom, retention compliance, and HA constraints remain satisfied under 1.5x peak burst.
- **Wall:** `lower_bound` arithmetic proof from locked SLA capacity x minimum market unit price; name the exact SLA relaxation as Next Rung.

## Non-Code: Zero-Drift Executable Docs
- **Oracle:** Lock the list of doc files and an automated extractor that executes every code block, CLI command, and internal file link against the real repo (`--mode pass_rate`, target `100%`).
- **Climb:** Rung 1: fix broken links/typos. Rung 2: fix stale flags/outputs. Rung 3: convert manual snippets into tested runnable scripts/fixtures included or verified by CI.
- **Anti-cheat:** Run the doc audit inside a clean working directory (`record-check --kind unseen_holdout`) so local state cannot mask missing prerequisites.

## Non-Code: Cut Ops Alert Noise 95% with 100% Incident Recall
- **Oracle:** Lock historical alert logs + ground-truth postmortem incident timestamps (`--mode json_value` for alert volume, plus hard 100% recall check).
- **Climb:** Rung 1: silence known flapping monitors. Rung 2: deduplicate correlated downstream alerts by root service. Rung 3: switch static threshold alerts to symptom-based SLO burn-rate rules.
- **Anti-cheat:** `record-check --kind unseen_holdout` verifying 100% incident recall on a held-out time slice of historical logs.
