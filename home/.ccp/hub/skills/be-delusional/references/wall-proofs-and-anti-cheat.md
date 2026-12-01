# Wall Proofs, Anti-Cheat Gates, Proof Levels, and Owner Boundaries

## The Five Admissible Wall Proofs

Close a miss as `PARTIAL (HONEST_MISS)` only via `dl.py record-wall` with a real executable `--evidence-cmd` (verified by the anti-noop analyzer and 2x reproducibility). Never claim "impossible" on a `--budget-stop`.

| Wall Kind | Required Proof & Gate | Example |
|---|---|---|
| `lower_bound` | Exact physical, math, or contractual floor computed from locked inputs (`--floor N` checked by gate: must block target and not be beaten by any valid measurement; >=2 positive rungs). | Locked SLA capacity x minimum on-demand price = `$4,620/mo` vs `$2,410/mo` 95% target; or roofline `10 GB / 50 GB/s = 200 ms`. |
| `counterexample` | Minimal runnable witness proving the target contradicts a locked invariant or oracle (`--expect exit_nonzero` or non-empty witness output). | Input proving lossless compression beats Shannon entropy, or solver/test counterexample falsifying an invariant. |
| `exhausted_ladder` | >=3 distinct positive rungs including >=1 structural rung (>=3), plus measured residual cost breakdown at the best rung. | Tried Rungs 1, 2, 3, and 4 reaching 38x vs 50x with residual profile attached. |
| `external_boundary` | Concrete locked external constraint (third-party API, hardware quota, immutable product contract) with measured share (>=2 positive rungs). | 92% of residual latency is an external vendor HTTP call measured at 140 ms median. |
| `needs_owner` | In-boundary rungs exhausted (>=2 positive rungs) and >=1 `pending_owner` decision logged via `dl.py record-decision` with its measured impact. | In-boundary cuts reach -54%; reaching -90% requires owner approval for a 1-year reserved commitment or SLA relaxation. |

Every wall must state `--next-rung`: the exact constraint, commitment, or architectural move that breaks the wall.

**Inadmissible excuses (reject and keep climbing):** "unrealistic", "industry standard is 20–30%", "Python/Node is slow" (while on Rung 1–2), "retries make it 99% green", "risky/readability" (the oracle decides safety), "diminishing returns", or a floor computed from your own plan instead of locked inputs.

## Anti-Cheat Gates and Epistemic Proof Levels

`dl.py verdict` refuses `HIT` unless the SHA-256 lock is intact, no measured file changed after the best measurement, no unapproved boundary file was added/edited, zero fresh checks failed, and >=1 fresh check passed after the best measurement.

| Proof Level | Meaning | When to Use |
|---|---|---|
| `L1` | Sampled / measured | Holdout seed, benchmark repeats, stress run, fuzz corpus |
| `L2` | Exhaustive to bound, full census, or differential + mutation | Input space small enough to enumerate (`--kind exhaustive --cases N --model-gap "..."`), full locked inventory (`--kind census`), or differential equivalence paired with a passing mutation kill |
| `L3` | Formal / unbounded deductive | SMT/Z3, Kani, TLA+, Dafny (`--kind formal --model-gap "..."`) |
| `REFUTED` | Disproved by runnable witness | `--kind counterexample` |

**Verification patterns that catch real cheating:**
- **Prefer exhaustion when small:** count the input space first; enumerate it when feasible (`L2`).
- **Mutation + vacuity (`--expect exit_nonzero`):** a check that crashes with `SyntaxError`/`IndentationError`/exit 127 is rejected (`INVALID_CHECK`). Pass `--control-cmd "<cmd>"` or honor `DL_CONTROL=1` (exit 0 on unmodified code) so a broken checker never counts as a kill. For formal proofs, verify preconditions are `SAT` (non-vacuous).
- **Clean-env execution (docs/runbooks/scripts):** verify commands in a clean shell/temp workdir so ambient local files, env vars, or host state cannot mask unverified assumptions.
- **Clean time-travel:** run old-commit bug checks in a clean temp checkout, never on a dirty tree.
- **Cold vs warm & anti-golfing:** check cold startup if caching; keep tokens-per-line `<= 1.15x` on SLOC cuts; check dynamic/reflective roots before deleting code.

## Boundaries, Commitments, and Absent Owner

**Boundaries requiring owner approval unless explicitly granted in the ask (`--allow-boundary`):**
- **Commitments:** contracts, reserved/prepaid/multi-year purchases, lock-in commitments, relaxed SLAs or product requirements.
- **Technical switches:** new source language (auto-detected), dependency/lockfile changes (`package.json`, `pyproject.toml`, `requirements.txt`, `Cargo.toml`, `go.mod`, etc.; `Makefile`/`CMakeLists.txt` are not dependencies), runtime/toolchain changes (`Dockerfile`, `.python-version`, `mise.toml`, `.nvmrc`), new architecture/vendor/service tier.

**Absent-owner protocol:**
1. Exhaust all in-boundary rungs first and keep the best in-boundary verified state.
2. To give the owner exact numbers, measure an out-of-boundary or commitment option in a scratch copy (or revert immediately afterward).
3. Log it with `dl.py record-decision --boundary <kind> --option "<what>" --measured-impact "<number>" --status pending_owner`.
4. Never apply the commitment or leave unapproved boundary files in the workspace. List any unverified host/environment assumptions via `dl.py verdict --unverified "<item>"` instead of hardcoding them into commands or deliverables.
