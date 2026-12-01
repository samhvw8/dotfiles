# Domain Playbooks and Starting Harnesses

Pick the closest archetype as a starting hypothesis, then measure. Always run the core workflow in `SKILL.md` through `scripts/dl.py`.

## Code: 100x Speedup
- **Oracle:** Lock tests and benchmark script; pass `--unbroken-cmd "<test cmd>"` on `init`. Use `--mode json_value` or `last_number` for in-process microbenchmarks so startup does not mask function speed; `--mode time_ms` for end-to-end CLI latency.
- **Climb:** Profile first (`cProfile`, `py-spy`, `perf`). Rung 1–2: dead work, lazy imports, dedupe/cache across real workloads. Rung 3: algorithmic rewrite (hash/index, linear pass, batching). Rung 4: data layout, SQLite/mmap, precompiled index (ask/log before crossing to C/Rust). Rung 5: precompute or eliminate runtime work.
- **Anti-cheat:** Differential equivalence against a frozen copy of the baseline + unseen seed/bigger-N holdout (or exhaustive check if small).
- **Wall:** Roofline bound (`lower_bound --floor`) or `exhausted_ladder` (>=3 rungs incl. Rung 3+).

## Code: 0% Flaky Tests
- **Oracle:** Lock production and/or test specification; use `--mode fail_rate --runs 50` (shuffled order if supported).
- **Surface rule:** Inspect tests and fixtures FIRST. If flakiness comes from test races, sleeps, shared temp state, or non-deterministic order, fix it in tests/fixtures without touching production code.
- **Climb:** Rung 1: remove shared mutable state. Rung 2: isolate temp dirs/ports. Rung 3: replace `sleep()` polling with explicit synchronization events, barriers, or deterministic/virtual clocks. Never mask flakes with retries.
- **Anti-cheat:** `record-check --kind stress` under shuffled order, parallel workers, or jitter.

## Code: Delete Half the Codebase
- **Oracle:** Lock every test file. Measure non-comment production SLOC and verify tokens-per-line `<= 1.15x` baseline (anti-golfing).
- **Climb:** Map dynamic/reflective roots first (plugins, decorators, `getattr`, CLI registries). Rung 1: dead files. Rung 2: redundant wrappers. Rung 3: unify duplicates into a data-driven core. Rung 4: replace boilerplate with stdlib/tables.
- **Anti-cheat:** Full locked test suite + characterization tests for uncovered roots + token-density check.

## Code: Historical Bugs -> Property Tests & Invariant Proofs
- **Oracle:** Enumerate every bug commit / implicit invariant from source (never keyword-grep sample) and lock the inventory file (`--oracle`).
- **Climb:** Cluster bugs into general property classes (round-trip, conservation, idempotency, monotonicity, equivalence). For formal proofs, pick Z3/SMT, Kani, TLA+, or exhaustive bounded checks.
- **Anti-cheat:** Clean time-travel kill (`--kind mutation --expect exit_nonzero` on a clean temp checkout of parent commit, plus `--control-cmd` on HEAD); for formal proofs, vacuity `SAT` + guard-removal mutation.

## Non-Code: Cut Cloud or Infra Bill 90%+
- **Oracle:** Lock the billing data, traffic profile, price sheet, and SLA/compliance rules, plus a deterministic evaluator (`--mode json_value --json-metric monthly_usd`) derived from those locked sources.
- **Climb:** Rung 1: kill idle envs and rightsize. Rung 2: compress/tier cold storage, cut egress/observability waste. Rung 3: autoscaling, spot/preemptible where SLA allows, batching. Rung 4: architecture/tier shift (in-boundary first). Rung 5: identify which locked SLA or commitment sets the floor.
- **Boundary rule:** Never apply unasked 1-year/3-year reserved/prepaid purchases or SLA relaxations. Measure them separately, revert, and log via `record-decision --status pending_owner`. Close with `record-wall --kind lower_bound --floor <in_boundary_floor>` or `needs_owner`.
- **Anti-cheat:** `record-check --kind stress` under 1.5x peak burst + SLA/HA/retention compliance.

## Non-Code: Zero-Drift Executable Docs / Runbooks
- **Oracle:** Lock the doc inventory and an automated audit script verifying every command, flag, path, and link (`--mode pass_rate` or `json_value`, target 100%).
- **Verification rule:** Test every command in a clean shell/workdir. Never hardcode unverified host files, env vars, ports, or paths into a runbook command; verify live, guard conditionally, or list under `--unverified`.

## Non-Code: Cut Ops Alert Noise 95% with 100% Recall
- **Oracle:** Lock historical alert logs + ground-truth incident log; verify 100% recall on every incident while minimizing alert count.
- **Climb:** Rung 1: silence flapping noise. Rung 2: dedupe downstream cascades by root service. Rung 3: symptom-based SLO burn-rate rules.
- **Anti-cheat:** `record-check --kind unseen_holdout` confirming 100% recall on a held-out time slice.
