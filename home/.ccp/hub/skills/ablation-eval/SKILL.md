---
name: ablation-eval
description: Run pre-registered, blinded multi-arm ablation evals to prove empirically which agent instructions, skills, docs, MCP servers, or guardrails earn their context window. Use when testing full vs minimal AGENTS.md/rules/skills, comparing prose rules against teaching linters, measuring MCP or skill ROI, or pruning obsolete scaffolding after a model upgrade. For converting enforceable prose into lints/types/tests first, use `enforce-in-code`; for editing a single prompt, use `prompt-architect`.
---

# Ablation Eval

Prove empirically whether instructions, skills, MCP servers, or guardrails earn their context window before keeping them. Never decide by intuition or self-judging.

## Supported Experiment Types

Pick the arm layout that matches the question (see [references/experiment-designs.md](references/experiment-designs.md) for blueprints):
1. **Prose diet**: Full instructions/skills vs domain-only instructions vs minimal root instructions (0 skills/extra docs).
2. **Prose vs Enforcement**: Prose rulebook vs minimal prose + teaching linter/hook.
3. **MCP / Skill ROI**: Target skill or MCP enabled vs disabled on the same base model.
4. **Model-upgrade pruning**: Old scaffolding vs stripped baseline on the newer model.

## Step 1: Pre-Register Protocol Before Running

Freeze the tasks, arms, replicates, and prune rule before inspecting any run:
- Select **1 to 3 representative real tasks** from the repo with an objective rubric and deterministic probe tests (`pytest`, build, CLI check).
- Create **clean commits** (or refs) per arm that differ **only** in the text/config under test.
- Run **3 fresh isolated replicates** per `(task, arm)` when testing real LLM runs, plus an optional same-arm noise floor (`--noise-arm`).
- Pre-register the **prune rule** (default: drop the larger context arm unless its median rubric score beats the smaller arm by `>= 2.0` points, agreed two-order blind wins beat losses, and automated probe pass rate does not regress; flag `>= 2.0x` token cost ratio for user review).

## Step 2: Prepare Isolated Arms and Run

```bash
python3 scripts/ablate.py init \
  --repo <repo-path> --out <eval-dir> \
  --tasks <tasks.json-or-dir> \
  --arms full=<ref>,domain=<ref>,minimal=<ref> \
  --replicates 3 --noise-arm full

python3 scripts/ablate.py run <eval-dir> \
  --claude-model <model> \
  --probe-cmd "<deterministic check command>"
```

`init` creates detached worktrees under neutral shuffled IDs (`r01..`) and stores `runs-key.tsv` outside the judge directory so runners and judges never see arm names.

## Step 3: Audit Transcripts and Leaks

```bash
python3 scripts/ablate.py audit <eval-dir>
```

Inspect `audit.md` for:
- **Context utilization**: which instruction/skill/doc files were actually opened vs sitting unused in context.
- **Leaks**: reads outside the worktree, reads of `runs-key.tsv`/`key.json`/sibling `rNN` worktrees, or arm label strings leaking into run outputs. Any leak invalidates that comparison.
- **Cost**: median input/cache/output tokens, USD cost, tool calls, and wall time per arm.

## Step 4: Blinded Two-Order Judging

```bash
python3 scripts/ablate.py prepare-judge <eval-dir> --rubric <rubric.md>
python3 scripts/ablate.py judge <eval-dir> --model <judge-model>
```

- `prepare-judge` strips branch names, arm names, commit SHAs, git `index` hashes, worktree paths, and run IDs, then fails closed if any leak remains.
- Every pair is judged in **both orders** (`-o1` and `-o2`) by a separate restricted read-only judge model (never the subject's own session).

## Step 5: Scorecard, Prune, and Loopback

```bash
python3 scripts/ablate.py score <eval-dir>
python3 scripts/ablate.py cleanup <eval-dir>
```

1. Count pairwise wins **only when both orders agree**; report order-flipped splits separately as judge noise.
2. Apply the pre-registered prune rule in `scorecard.md` and **delete everything that fails it** (`PRUNE`).
3. Turn recurring failure modes exposed across arms into executable lints, types, or tests via `enforce-in-code`, never new prose.
4. Run `cleanup` to remove temporary worktrees while preserving `audit.*`, `verdicts/`, and `scorecard.*`.
