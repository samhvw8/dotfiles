# The 5-Rung Approach Ladder and Inversion

## Contents
- Delusional Escalation Table (Code and Non-Code)
- The 5-Rung Ladder
- Inversion Prompts
- When to Jump Rungs

## Delusional Escalation Table (Code and Non-Code)

Pick the extreme target before judging feasibility. Every ask must resolve to an external metric and a locked oracle.

| Domain | Ordinary Ask | Delusional Escalation | Metric & Oracle |
|---|---|---|---|
| Runtime / CLI / API latency | "Make this faster" | "Make this 50x–100x faster (or sub-10 ms p99)" | Median & p95/p99 ms on locked workload + differential equivalence |
| Flaky tests / reliability | "Reduce test flakiness" | "Make this suite 0% flaky across 50+ runs and randomized order" | Fail rate (%) across N runs + randomized/stress holdout |
| Parser / input security | "Fix this crash" | "Find every crash/hang class and reach 0 crashes on 20,000+ fuzzed inputs" | Crash/hang count on fuzz corpus + locked valid-input oracle |
| Codebase / bundle size | "Clean up dead code" | "Delete 50% of production code without breaking any locked test" | Non-comment SLOC + locked test SHA-256 + anti-golfing token density |
| Bugs & regression coverage | "Add a regression test" | "Turn every historical bug fix into a time-travel kill-verified property" | % of mined bug commits killed by properties on parent commit |
| Correctness / invariants | "Review edge cases" | "Extract every implicit invariant and formally prove or falsify each" | Count of locked invariants proved (vacuity+mutation checked) or falsified |
| Cloud / infra cost (non-code) | "Save on AWS/GCP bill" | "Cut monthly spend 90%–95% with zero SLA violations" | Monthly USD from locked pricing + SLA/capacity compliance verifier |
| Data quality / pipelines (non-code) | "Clean up this dataset" | "Reach 100% schema/referential integrity and 10x smaller storage" | Validation pass rate (%) + exact row/checksum preservation |
| Docs / runbooks (non-code) | "Update the docs" | "Make 100% of commands, flags, and links executable and verified" | Passing command/link audit rate (%) against live codebase |
| Ops / alerting (non-code) | "Too many alerts" | "Cut alert noise 95% with 0% missed true incidents on historical logs" | Alert volume cut (%) + 100% recall on locked incident log |
| Research / literature sweep (non-code) | "Check what exists" | "Map every primary implementation and reproduce top claims locally" | Verified primary sources + reproducible numbers vs unverified claims |

## The 5-Rung Ladder

Cheap tweaks rarely deliver 10x–100x gains. Use early rungs to clear noise and measure the true bottleneck, then climb immediately when gains plateau.

### Rung 1: Trim Waste
- Remove dead code, idle resources, eager startup work, debug logging in hot loops, or obviously bad flags.
- **Typical yield:** 1.2x–3x. Never treat a Rung 1 plateau as the final limit.

### Rung 2: Eliminate Redundant Work
- Stop doing the same work twice: lazy initialization, deduplicating I/O or queries, batching network round-trips, compressing/tiering cold data, caching across real multi-input workloads (never hardcoding fixtures).
- **Typical yield:** 2x–10x.

### Rung 3: Change the Algorithm, Protocol, or Schedule
- Replace quadratic scans with hash/index lookups or linear single-pass parsers.
- Replace `sleep()` polling and wall-clock races with virtual clocks, synchronization barriers, or event-driven waits.
- Replace always-on static capacity with autoscaling, spot/preemptible pools, or streaming pipelines.
- **Typical yield:** 5x–100x.

### Rung 4: Change the Representation or Execution Model
- Change the data layout (columnar, packed structs, precompiled binary index, SQLite/mmap instead of reparsing JSON).
- Cross the runtime boundary when the host runtime itself is the floor (e.g., compile a hot loop or CLI fast path in C/Rust/Zig when Python/Node interpreter startup is 40 ms).
- Change the architecture or vendor tier (edge caching, self-hosted or embedded DB instead of managed multi-hop proxies).
- **Typical yield:** 10x–1000x.

### Rung 5: Invert the Problem
- Ask: **"What assumption makes this problem hard, and what happens if we remove it?"**
- Instead of making work faster, eliminate the need to do the work at runtime (precompute at build time, push to compile time, prove statically, replace retries with deterministic state machines).
- When Rung 5 reveals that only a locked external constraint blocks the target (e.g., a legal retention law, a multi-AZ contract, a hardware bus speed), you have found the exact **wall** to measure and prove.

## Inversion Prompts

Use these questions whenever Rung 1–3 stall below the target:

1. *"If this had to finish in 1 millisecond (or cost $0, or have 0 failures), what could NOT exist in the execution path?"*
2. *"Which piece of the current runtime, library, or cloud vendor owns the floor we just hit?"*
3. *"Are we optimizing a symptom (e.g., adding retries to flaky tests, caching a slow regex) instead of deleting the root mechanism?"*
4. *"Can we shift work across time (build-time vs run-time), space (pre-indexed vs scan), or abstraction (native binary vs interpreted script)?"*
5. *"Which single locked constraint, if relaxed by the owner, would make the target trivial?"* (Use this to write the Next Rung on an honest miss.)

## When to Jump Rungs

- Profile or decompose costs **before** editing. If Amdahl's Law or a cost breakdown shows Rung 1 can save at most 20% while the target requires 95%, skip straight to Rung 3 or Rung 4 after recording Rung 0.
- Never stop after Rung 1 or Rung 2 because "we already improved it a lot." Record the rung, inspect the remaining cost breakdown, and climb.
