# Enforcement Patterns

Recipes for turning prose rules into executable checks with zero per-turn token cost.

## Contents
- [Teaching Error Message Format](#teaching-error-message-format)
- [Stack Recipes](#stack-recipes)
- [Harness Hooks (`PreToolUse` / `PostToolUse`)](#harness-hooks-pretooluse--posttooluse)
- [Diff-Only Ratchet for Legacy Code](#diff-only-ratchet-for-legacy-code)
- [Always-Loaded Byte-Budget Gate](#always-loaded-byte-budget-gate)

## Teaching Error Message Format

Move "how to fix" prose out of `AGENTS.md` and into the failure output of the check that catches it:

```text
[RULE-ID] <what violated the rule> (<file>:<line>)
  Why: <one-line reason>
  Fix: <exact code change or command to run>
```

Keep messages short and actionable so an agent reading stderr resolves the issue in one step without needing system-prompt instructions.

## Stack Recipes

- **Python (`ruff`, AST, `pytest`)**:
  - Enable strict `ruff` rules in `pyproject.toml` instead of naming style/import rules in markdown.
  - Write small `ast` tests under `tests/test_architecture.py` for forbidden imports, unclosed resources, or banned calls (`subprocess(..., shell=True)`).
- **TypeScript / JavaScript (`tsconfig`, `eslint` / `biome`, boundary tests)**:
  - Turn on `strict`, `noUncheckedIndexedAccess`, and `exactOptionalPropertyTypes` instead of prose warnings about `any` or `undefined`.
  - Use `eslint` `no-restricted-imports` / `no-restricted-syntax` with custom `message` strings formatted as teaching errors.
- **Go (`go vet`, `golangci-lint`, test guards)**:
  - Enforce error wrapping, context propagation, and banned packages via `.golangci.yml` or a small `go/analysis` / `go list` test.
- **Rust (`clippy`, newtypes, `deny`)**:
  - Replace unit/ID mix-up warnings with newtype wrappers; enforce lints via `[lints.clippy]` in `Cargo.toml`.
- **Module Boundaries & Cycles**:
  - Run `codegraph cycles` in CI or pre-commit for repos with a `.codegraph/` index instead of writing prose about layering.
  - For app-level runtime journeys and `mise run verify`, use the `create-verify` skill.

## Harness Hooks (`PreToolUse` / `PostToolUse`)

When a rule governs **agent behavior** rather than source files (for example: blocking edits to generated files, preventing `rm -rf`, enforcing `mise` over raw `npx`, or blocking writes outside allowed dirs):
- Implement a lightweight hook script reading stdin JSON (`tool_name`, `tool_input`).
- Return non-zero (or deny JSON) with a teaching error message when violated.
- Prefer repo/harness hooks over "NEVER run X" prose, because hooks cannot be forgotten late in a long context.

## Diff-Only Ratchet for Legacy Code

When a new lint catches pre-existing violations outside your task scope:
1. Count baseline violations per file (or gate only lines added in `git diff --unified=0 <base>...HEAD`).
2. Fail CI if new violations appear or if the count exceeds the recorded baseline.
3. Update the baseline automatically downward whenever violations are removed.

## Always-Loaded Byte-Budget Gate

Prevent instructions from growing back after pruning:

```python
# Example CI check: fail if always-loaded root docs exceed ceiling
from pathlib import Path
import sys

CEILING_BYTES = 4096
total = sum(Path(p).stat().st_size for p in ("AGENTS.md", "CLAUDE.md") if Path(p).exists())
if total > CEILING_BYTES:
    sys.exit(
        f"[DOC-BUDGET] Always-loaded root docs are {total} bytes (ceiling: {CEILING_BYTES}).\n"
        "  Why: Every byte loads on every agent turn.\n"
        "  Fix: Enforce the rule in lint/tests or move rare detail to a lazy doc/skill."
    )
```
