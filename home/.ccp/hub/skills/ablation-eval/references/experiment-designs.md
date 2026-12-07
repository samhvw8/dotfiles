# Experiment Designs and Artifacts

Reference blueprints for running clean, confounder-free ablations with `scripts/ablate.py`.

## Contents
- [Experiment Blueprints](#experiment-blueprints)
- [Tasks and Rubric Format](#tasks-and-rubric-format)
- [Judge Output Contract](#judge-output-contract)
- [Common Confounders and Leak Checks](#common-confounders-and-leak-checks)

## Experiment Blueprints

| Type | Arms (`--arms`) | Probe Focus | Default Prune Rule |
|---|---|---|---|
| **Prose diet** | `full=main,domain=<commit>,minimal=<commit>` | Build/test pass + task invariants | Drop larger arm unless median beats smaller by `>= 2.0` pts and agreed wins > losses. |
| **Prose vs Enforcement** | `prose=<ref>,lint=<ref>` | Same failing edge-case probes | Drop prose if teaching linter achieves equal or higher probe pass rate at lower token cost. |
| **MCP / Skill ROI** | `with_tool=<ref>,base=<ref>` | Accuracy + end-to-end tool tasks | Drop MCP/skill if base achieves parity without extra tool/schema tokens. |
| **Model-upgrade pruning** | `legacy_scaff=<ref>,stripped=<ref>` | Real repo tasks on new model | Drop legacy scaffolding unless it beats stripped by `>= 2.0` pts without raising errors. |

## Tasks and Rubric Format

`--tasks` accepts either:
- A JSON file containing a list of `{"id": "<slug>", "prompt": "<task prompt>"}` objects, or
- A directory of `*.md` files where each filename stem is the task ID and the file text is the task prompt.

Write `rubric.md` with explicit 0–10 criteria (for example `correctness`, `completeness`, `minimal_diff`, `verification`) so the blind judge scores shared deliverables consistently across Answer 1 and Answer 2.

## Judge Output Contract

`ablate.py judge` asks the restricted judge to read `<eval>/judge/rubric.md` and `<eval>/judge/packets/<packet>.md` and end with one raw JSON object:

```json
{
  "packet": "task1-p01-o1",
  "winner": "1",
  "scores": {
    "1": {"correctness": 8, "completeness": 8},
    "2": {"correctness": 6, "completeness": 7}
  },
  "reason": "One concise sentence naming the decisive diff or probe gap."
}
```

`winner` must be `"1"`, `"2"`, or `"tie"`.

## Common Confounders and Leak Checks

- **Dirty baselines**: Commit all changes before creating arm branches so worktrees differ only in the tested text/config.
- **Git history leaks**: Do not pass git log history differences to runners; `init` creates detached worktrees at each arm ref, and `prepare-judge` strips commit SHAs and diff index lines.
- **Self-judging**: Always pass a separate `--model` (or separate judge session) in `judge`, never the session that authored the arms or ran the subjects.
- **Noise floor**: Pass `--noise-arm <arm>` in `init` to schedule an extra replicate of one arm (`<arm>2`) and measure intra-arm variance vs real arm deltas.
