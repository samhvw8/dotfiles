---
name: spock
description: "Write, check, prove, lint, migrate, and trace-validate `.spock` formal specifications with Spock (`spock check`, `--gpu`, `--exact`, `--symbolic`, `spock prove`, `spock trace`, `spock test`, `spock lint`, `spock migrate`). Use when working with `.spock` files or Spock protocol verification; for `.tla` models and visual statecharts use `everystate` and `statechart`, and for general math or algorithm proofs use Lean 4."
---

# Spock

Write and verify typed state-machine and protocol specifications in `.spock`, then check real implementation traces against the same model.

## Setup

Check that `spock` is installed; otherwise add it globally with `mise`:

```sh
command -v spock || mise use -g github:leostera/spock
```

On `v0.18.0`, `spock prove` and `spock check --symbolic` require an external SMT solver (`z3` by default, or `cvc5`) on `PATH`. Dotfiles install `z3` through `[bootstrap.packages]` (`brew:z3` on macOS, `apt:z3` on Linux).

## Choose the Right Tool

| Question | Tool | Why |
|---|---|---|
| Typed protocol spec, large finite state space (`--gpu`), past/bounded/branching/MDP logics, push-button unbounded induction, or built-in NDJSON trace / WASI DST | **Spock** (`spock`) | Static types eliminate `TypeOK` and `UNCHANGED` bugs; Cranelift CPU JIT + Metal/CUDA GPU; Z3 inductive proofs; integrated `trace` and `test`. |
| Standard `.tla` + `.cfg` model or editorial `/statechart` state diagram | **TLA+** (`everystate` + `statechart`) | Mature `.tla` ecosystem, `everystate conform`, and direct `eleganchart tla` statechart rendering. |
| Arbitrary mathematical, arithmetic, recursive, or data-structure proof with zero trusted solver gap | **Lean 4** (`http:lean@4.34.1`) | Small proof-checking kernel with `0` `sorry` and `0` custom axioms; pairs with `eleganchart lean` proof graphs. |

## Syntax and TLA+ Translation

Do **not** guess `.spock` syntax from memory. Run the installed binary's built-in guide to get the exact syntax, types, temporal operators, and TLA+ translation table for the installed release:

```sh
spock skill
```

Two common pitfalls when writing proof models on `v0.18.0`:
- `assumptions = [...]` takes function names (`[State::limit_nonneg]`), **not** inline boolean expressions.
- Add `deadlock = false;` on `spock prove` and `spock check --symbolic` models unless deadlock is handled separately, because both commands exit `15` (`unchecked: deadlock`) otherwise.

## Core Commands

### 1. Explicit-state model checking (`spock check`)

```sh
spock check [PATHS] [--model NAME] [--filter SUBSTR] [--exact] [--gpu] [--no-cache] [--max-distinct N] [--json]
```

- Default mode enables cone-of-influence (COI) and partial-order reduction (POR).
- Pass `--exact` for unreduced BFS counts (`1:1` parity with TLC) and final sign-off when `State` equality or map keys matter.
- Pass `--gpu` to run exact-state bit-packed BFS on Apple Silicon Metal or NVIDIA CUDA. `Nat` and fixed-width integers fall back to CPU, and sandboxed shells without Metal device access fall back to CPU automatically.

### 2. Unbounded proofs and bounded symbolic checking (`spock prove` / `--symbolic`)

```sh
spock prove [PATHS] [--model NAME] [--solver z3|cvc5] [--timeout SECS] [--triage-depth N] [--no-vacuity] [--json]
spock check --symbolic --depth N [PATHS] [--model NAME] [--solver z3|cvc5] [--timeout SECS]
```

- Declare `inductive = [...]` invariants on an abstract model (unbound `type` / `const`).
- When an obligation fails, inspect the two-state counterexample to induction (CTI); `--triage-depth` (default `6`, `0` disables) checks whether the pre-state is reachable (real bug) or merely needs a stronger inductive invariant.

### 3. Trace conformance and real-code testing (`spock trace` / `spock test`)

```sh
spock trace <SPEC> <TRACE|-> [--model NAME] [--require-all-actions] [--require-all-fields] [--max-stutters N] [--json]
spock trace gen <SPEC> [--model NAME] [--strategy coverage|random|bfs] [--count N] [--steps N] [--seed N] [--out PATH]
spock test [PATHS] [--mode dst|drive] [--seed N | --seeds N] [--steps N] [--list] [--json]
```

- `spock trace` checks NDJSON logs line by line (exit `14` on mismatch, pinpointing the first diverging step).
- `spock test` runs `test name { .. }` blocks for WASI deterministic simulation (`mode = dst`) or model-driven testing with `ddmin` shrinking (`mode = drive`).

### 4. Linting and migration (`spock lint` / `spock migrate`)

```sh
spock lint [PATHS] [--model NAME] [--no-search] [--measure N] [--json]
spock migrate <TLA|QNT> [CFG] [-o OUT.spock] [--model NAME] [--no-opt] [--keep-typeok] [--json]
```

- Run `spock migrate` to convert existing `.tla` + `.cfg` or `.qnt` models into typed `.spock`, then run `spock check --exact` to confirm matching state counts and depth.

## Soundness and Pre-1.0 Guardrails

Spock is pre-1.0 (`v0.18.0`). Apply these four checks before trusting a pass:

1. **Prove the spec can fail.** Remove a `require` guard, flip a mutant, or feed an invalid NDJSON trace and confirm `spock` catches it with a non-zero exit.
2. **Sign off with `--exact`.** Automatic COI projection can alter `State` equality and map-key identity when states differ only in a dead field (upstream issue `#84`). Run `spock check --exact` on final verification when invariants or maps key on `State`.
3. **Avoid fairness binder shadowing.** Do **not** reuse a fairness action's parameter name inside a quantified fairness binder (upstream issues `#85` and `#86`).
4. **Mind the trust boundary.** `formal/TypedTLA` proves the paper logic in Lean 4, **not** the Rust/Cranelift/GPU/SMT engine. For high-stakes invariants, cross-check against `everystate` (`.tla`) or Lean 4, and replay every counterexample against real code.
