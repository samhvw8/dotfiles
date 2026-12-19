---
name: create-verify
description: Scaffolds a standardized `mise run verify` verification harness for a repo — single-source-of-truth `--list` feature map, `--doctor` preflight, PID-safe real-env execution with post-teardown proof artifact assertions, and opt-in `--fuzz` Bombadil hook. Use when setting up verification for an app or CLI ("create verify", "add mise run verify", "set up verification harness", "add feature map", "add bombadil fuzz").
---

# Create Verification Harness (`mise run verify`)

Build one standard entry command (`mise run verify`) so agents and humans verify the real app in one call and review proof artifacts instead of raw diffs.

## Required Interface (`scripts/verify.sh` or `dev/verify.sh` + `[tasks.verify]` in `mise.toml`)

1. **`mise run verify -- --list` (Feature Map — single source of truth):**
   - Prints a table derived directly from the script's own case arrays: `feature | how user reaches it | what proves it works`.
   - Never maintain a separate markdown feature map that drifts from the script.
2. **`mise run verify -- --doctor` (Read-only preflight):**
   - Checks required runtimes, binaries, ports, daemon health (e.g., `bsk status`, `podman ps`, `ssh me.ubuntu.home` if needed), and auth state before driving.
   - Fails loudly with exact fix commands; never mutates state.
3. **`mise run verify` (Default end-to-end + property run):**
   - Runs `--doctor` → static pre-checks (lint/typecheck/syntax) → **real-interface (E2E) journeys** + **property-based tests** (static checks and unit tests alone are not verification; mocking data and external I/O at the boundary is allowed for determinism and safety):
     - **Web UI:** start local dev server (record **only** `SERVER_PID=$!`), drive key screens with `bsk` (light/dark, key flows), save PNGs/videos to an ignored output dir (e.g., `dev/out/verify/`).
     - **CLI / Infra:** run built binary via `bash` against an isolated temp fixture or Podman container (never mutate live host config); check exit codes, stdout/stderr, and latency budget.
     - **API / Service:** start service against mocked/isolated data & I/O and drive real HTTP/RPC endpoints.
     - **Native macOS GUI:** launch built app and drive via `cua-driver`, capturing screenshots.
     - **Mobile:** drive via `phone-harness` (or platform UI driver), capturing screenshots.
   - **Safe teardown:** `trap cleanup EXIT` kills **only** recorded child PIDs (never `pkill` by process name).
   - **Post-teardown artifact assertion:** after cleanup finishes, assert every expected proof artifact still exists on disk and is non-empty (teardown must never eat evidence).
   - **No weakened journeys:** if seed data or state is missing, fail loudly and document the prerequisite; never silently skip a journey.
   - **Isolation check:** verify whether two instances can run side-by-side without clobbering ports/state; if not, refuse to double-drive a shared instance.
   - **Stand-in delta disclosure:** when verified in a container or local stand-in, list every setup step or env assumption the real target does not have.
4. **`mise run verify -- --fuzz` (Property-based testing — context-dependent):**
   - Pick the property-testing tool that fits the stack and interface (run fast properties in default `verify` and longer fuzzing in `--fuzz`):
     - **Web:** `bombadil browser test <url> [spec.ts] --time-limit=30s --exit-on-violation` (zero-spec defaults catch uncaught exceptions, console errors, and HTTP 4xx/5xx).
     - **TUI / CLI:** `bombadil terminal test --specification=spec.ts <cmd> --time-limit=30s --exit-on-violation`.
     - **APIs:** `schemathesis` (or contract-driven fuzzing) against mocked/isolated state.
     - **Domain / parsers / state machines:** `hypothesis` (Python), `fast-check` (TS/JS), `proptest` (Rust), `rapid`/`testing/quick` (Go), or custom invariant generators.
   - If a required property-test tool (e.g. `bombadil`) is not installed, exit 1 with the exact install command (e.g. `mise use -g npm:@antithesishq/bombadil`).

## Prove Before Handoff
Before calling the harness done, execute all four and report real output:
1. `bash <verify.sh> --list` (verify table renders cleanly)
2. `bash <verify.sh> --doctor` (all preflight checks green)
3. `bash <verify.sh>` (full run exits 0, ports clean after teardown, proof artifacts verified on disk; open at least 1 screenshot if UI)
4. `bash -n <verify.sh>` (plus `shellcheck` if installed)

**Optional formal verification (propose, do not require):** if the repo has concurrency, retries, state machines, or unbounded invariants that tests cannot exhaust, ask the user whether formal verification (`create-formal-verification-skill` + `statechart`, backed by `everystate`; install with `mise use -g github:mattzcarey/everystate` if missing) is needed before generating one.

## Maintenance Triage
When `mise run verify` fails later, classify before editing:
- **Doc/map drift:** feature intentionally changed → update the case registry.
- **Harness gap:** driver/selector/tool changed → fix `verify.sh` and re-drive.
- **Verified-unreachable:** mark a journey unreachable only with the concrete missing prerequisite and the route attempted; a missing prerequisite not listed in the map counts as drift.
- **Product regression:** real bug → report and fix product code, never loosen the check.
