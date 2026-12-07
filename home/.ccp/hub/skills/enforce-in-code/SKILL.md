---
name: enforce-in-code
description: Audit unstructured agent-facing text (AGENTS.md, CLAUDE.md, rules, skills, architecture/spec docs, global ccp profiles, MCP tool schemas), replace enforceable prose with types, lints, hooks, architecture tests, and teaching error messages, and delete dead prose. Use when auditing or shrinking repo instructions, turning recurring agent mistakes or postmortems into automated checks, cutting always-loaded token tax, or preparing a minimal instruction baseline. For authoring or tuning a single prompt or skill, use `prompt-architect`; for app-level `mise run verify` E2E harnesses, use `create-verify`; for proving whether remaining prose earns its tokens, use `ablation-eval`.
---

# Enforce in Code

Replace every agent instruction that code can enforce with types, lints, hooks, or tests, then delete the dead prose. Prose in always-loaded files charges tokens on every turn; an executable check costs zero tokens until an edit breaks it.

## Modes

- **Audit** (read-only): Run the inventory and transcript telemetry, classify every claim, and return a prioritized cut/harden backlog.
- **Harden** (default): Audit, implement checks with proof of bite, delete the replaced prose, and report before/after token savings.

## Step 1: Inventory and Measure Real Usage

Run the bundled inventory script before reading files by hand, because it measures exact byte/token footprints and flags dead files from transcripts:

```bash
python3 scripts/inventory.py <target> --auto-transcripts
# Include global ccp/Claude rules, skill frontmatter, and MCP configs:
python3 scripts/inventory.py <target> --include-global --auto-transcripts
# Supply explicit transcript logs or emit JSON:
python3 scripts/inventory.py <target> --transcripts ~/.claude/projects/<proj> --json
```

Review three categories in the output:
1. **Always-loaded tax** (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.cursor/rules/**`, global `rules/*.md`, skill frontmatter): paid every session.
2. **MCP configs**: flag high-count tool surfaces so unused servers can be trimmed.
3. **Lazy docs with zero opens**: `docs/`, `.okf/`, `references/`, and skill bodies never opened in transcripts are immediate prune or merge candidates.

## Step 2: Classify Every Claim (Lowest Rung Wins)

Split each remaining file into distinct claims and assign the lowest rung on this ladder that enforces it:

| Rung | Disposition | Rule |
|---|---|---|
| 1. **Delete** | Restates code/types, stale, or model already does it | Delete immediately; never keep prose that mirrors a schema or file tree. |
| 2. **Type / Schema / API** | Make invalid states unrepresentable | Replace prose invariants with types, enums, strict schemas, or safe defaults. |
| 3. **Lint / Hook / Arch Test** | Mechanical rule or forbidden pattern | Write a lint, AST check, `codegraph cycles` gate, or harness hook with a **teaching error message**. |
| 4. **Executable Verifier** | Runtime behavior, build, or E2E contract | Add a deterministic test or CI gate. For app-level E2E harnesses, delegate to `create-verify`. |
| 5. **Judgment Call** | Irreducible trade-off or project-specific choice | Keep one imperative line plus its reason; mark as an ablation candidate for `ablation-eval`. |

Read [references/enforcement-patterns.md](references/enforcement-patterns.md) for teaching error message templates, stack-specific lint recipes, diff ratchets, and byte-budget checks.

## Step 3: Enforce First, Prove Bite, Then Delete Prose

Never delete an active guardrail before its replacement check runs and bites.

1. **Implement the check** in CI, pre-commit, project lint config, or a harness hook (`PreToolUse`/`PostToolUse`).
2. **Format every failure as a teaching error**: state `[rule-id]`, what broke, why, and the exact fix command or edit. That moves guidance out of the system prompt and into failure output.
3. **Prove bite**: trigger the new check on a real past violation or a temporary synthetic violation, confirm non-zero exit with the teaching message, revert the synthetic edit, and confirm green.
4. **Ratchet legacy debt**: if old code violates a new rule, enforce it on changed files/lines (`git diff`) or against a shrinking baseline count rather than disabling the check or editing unrelated code.
5. **Delete the replaced prose** from `AGENTS.md`, rules, skills, or docs. Keep only a short pointer if discovery is non-obvious.
6. **Add a root-doc byte budget** in CI (optional but recommended for active repos) so prose cannot creep back above the pruned ceiling.

## Step 4: Report

Present concrete numbers and proof, never estimates:
- **Before / After footprint**: always-loaded bytes & ~tokens, lazy bytes & ~tokens, and MCP surface count.
- **Dead files removed**: paths never opened in transcripts or restating code.
- **Enforced rules table**: `prose claim | rung & check path | proof of bite (fail -> fix pass) | prose deleted`.
- **Ablation candidates**: surviving judgment-call lines or skills ready to test empirically with `ablation-eval`.
