# The 5-Rung Approach Ladder, Inversion, and Surface Discipline

## Delusional Escalation Table (Code and Non-Code)

Pick the extreme target before judging feasibility. Keep the user's ask as a hard floor (`--ask-*`). Every ask must resolve to an external metric and a locked oracle.

| Domain | Ordinary Ask | Delusional Escalation | Metric & Oracle |
|---|---|---|---|
| Runtime / CLI / API latency | "Make this faster" | "50x–100x faster (or sub-10 ms p99)" | Median/p95 ms on locked workload + differential equivalence |
| Flaky tests / reliability | "Reduce test flakiness" | "0% flaky across 50+ runs and randomized order" | `fail_rate` across N runs + stress/shuffled holdout |
| Parser / input security | "Fix this crash" | "0 crashes/hangs across 20,000+ fuzzed inputs" | Crash count on fuzz corpus + valid-input oracle |
| Codebase / bundle size | "Clean up dead code" | "Delete 50% of production code, zero broken tests" | Non-comment SLOC + locked tests + token density <=1.15x |
| Bugs & regression coverage | "Add a regression test" | "Every historical bug fix -> kill-verified property" | % of locked bug-commit inventory killed on parent commit |
| Correctness / invariants | "Review edge cases" | "Extract and prove or falsify every implicit invariant" | Count proved (vacuity+mutation checked) or falsified |
| Cloud / infra cost (non-code) | "Save on cloud bill" | "Cut monthly spend 90%–95% with zero SLA violations" | Monthly USD from locked price sheet + SLA verifier |
| Data quality (non-code) | "Clean up this dataset" | "100% schema/referential integrity + 10x smaller" | Validation pass rate + exact row/checksum match |
| Docs / runbooks (non-code) | "Update the docs" | "100% of commands, flags, and links verified executable" | Pass rate of clean-env command/link audit vs live repo |
| Ops / alerting (non-code) | "Too many alerts" | "Cut alert noise 95% with 100% incident recall" | Alert volume cut + 100% recall on locked incident log |

## The 5-Rung Ladder

Cheap tweaks rarely yield 10x–100x. Decompose raw profiles/costs first; skip straight to Rung 3+ if Amdahl's Law shows Rung 1–2 cannot close the gap. Re-profile after every big gain because the bottleneck moves.

1. **Rung 1 — Trim waste (1.2x–3x):** dead work, idle resources, eager setup, bad defaults, debug logging in hot loops. Never stop at a Rung 1 plateau.
2. **Rung 2 — Eliminate redundant work (2x–10x):** batch, dedupe I/O or queries, lazy load, compress/tier cold data, cache across real multi-input workloads (never memoize fixtures).
3. **Rung 3 — Change algorithm, protocol, or schedule (5x–100x):** O(n^2) to hash/index/linear pass; replace `sleep()` polling with synchronization events/barriers or virtual clocks; static capacity to autoscaling/scheduling.
4. **Rung 4 — Change representation or execution model (10x–1000x):** columnar/packed layout, precompiled binary index, SQLite/mmap instead of reparsing JSON, compiled hot path, storage/vendor tier shift. Often touches a boundary—exhaust Rungs 1–3 inside the boundary first!
5. **Rung 5 — Invert the problem (unbounded):** remove the need to do the work at runtime (precompute at build time, prove statically, replace retries with deterministic state machines).

## Inversion Prompts (Use on Any Stall)

1. *"If this had to finish in 1 ms (or cost $0, or fail 0 times), what could NOT exist in the path?"*
2. *"Which runtime, library, vendor, or contract rule owns the floor we just hit?"*
3. *"Are we patching a symptom (retries, sleeps, caching a slow regex) instead of deleting the root cause?"*
4. *"Can work shift in time (build vs run), space (pre-indexed vs scan), or owner (caller vs callee)?"*
5. *"Which single locked constraint, if relaxed by the owner, makes the target trivial?"* (That is your Next Rung.)

## Surface, Version, and In-Boundary Discipline

- **Smallest surface first:** prefer changes to tests, fixtures, or config over production code. If a test-only or config-only change hits the target (e.g., fixing test synchronization or race setup), do not modify production code. Check `## Change Surface` in `verdict`.
- **Respect declared versions:** never introduce syntax, stdlib calls, or CLI flags newer than the project's declared versions (`pyproject.toml`, `package.json`, `go.mod`, `.python-version`, `mise.toml`).
- **Exhaust in-boundary rungs before proposing a crossing:** never propose a language/vendor/commitment jump while O(n^2) loops, idle resources, or in-boundary waste remain.
- **Keep the user's metric honest:** wall time can hide a 100x work cut behind startup overhead; work counts can hide I/O wait. Measure the metric the user actually asked about, and check secondary impacts when they can diverge.
