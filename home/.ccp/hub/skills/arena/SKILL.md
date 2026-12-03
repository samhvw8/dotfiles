---
name: arena
description: >-
  Run a single-elimination tournament of N sub-agents (default 16, --quick for 8,
  --full for 100) over one task, each with a distinct strategy card (reasoning mode,
  workflow, strategy), with attack/defend/judge rounds and a post-final learn step.
  Invoke with /arena when you want competing solutions fought out to one winner.
argument-hint: "[--agents N | --quick | --full] [--seed S] [--no-learn] <task>"
disable-model-invocation: true
---

# arena

Run a tournament of N sub-agents over one task, each with a distinct strategy card, fighting through attack/defend/judge rounds until one solution survives. You are the orchestrator. Never compete, attack, or judge.

What the user typed after `/arena`: `$ARGUMENTS`

If blank or unexpanded, take the task from the user's most recent request in this conversation, and use your last answer to it as the baseline to beat.

## The tool

All bookkeeping runs through `bracket.py` in this skill's folder:

```bash
python3 "${CLAUDE_SKILL_DIR}/bracket.py" <command>
```

Below, `ARENA` means that command. If `${CLAUDE_SKILL_DIR}` is unexpanded, use the skill's base directory path. State lives in `.arena/<run>/arena.json` in the current directory; commands after `init` find it via `.arena/LATEST`.

Prompt templates live in `references/prompts.md` and the scoring rubric in `rubric.md`. `bracket.py` freezes both into the run folder at `init`.

## Step 1: size it

Parse flags from the request; everything else is the task.

| flag | meaning |
| --- | --- |
| `--agents N` | N competitors (default 16). |
| `--quick` | 8 competitors. |
| `--full` | 100 competitors (only when explicitly requested). |
| `--seed S` | Fix cards and pairings (default: random, recorded). |
| `--wave W` | Rolling pool concurrency limit (default 6; raise only if asked). |
| `--no-learn` | Skip the post-final learn step. |
| `--learn-from K` | Eliminated competitors the champion studies (default 6). |

Run `ARENA plan` with the size flags. Tell the user in one line the size and that a run can hit the session usage limit before the final (nothing is lost; resume with `ARENA status` then `ARENA next`), then start.

Before `spawn`, suggest accept-edits mode (`Shift+Tab`) because sub-agents write many files into `.arena/`. Do not change the user's settings yourself.

## Step 2: write the task file

Sub-agents cannot see this conversation. Write a standalone `.arena/task.md` containing:

- The request, in the user's own words where possible.
- Every stated requirement and constraint (audience, length, format, tone, stack, deadline, invariants).
- Context a stranger needs: absolute paths of relevant files, pasted data, product context, codebase conventions.
- Done criteria, if stated.
- If beating a prior answer: what the user disliked about it, in their words.

If the task depends on external or changing facts (versions, APIs, prices, laws, recent events), research them once yourself with Parallax (`parallax call` via `sh()` in `eval` in `omp`, `mcp__claude_ai_Parallax__*` via `ToolSearch` in Claude Code), `web_search`, or `WebSearch`. Write findings with URLs under `## Facts gathered for this task`. Competitors do not search the web.

Do not add unstated requirements or your own view of the right answer.

If beating an earlier answer, write it verbatim to `.arena/baseline.md`.

## Step 3: init

```bash
ARENA init --agents N --seed S --task-file .arena/task.md --baseline-file .arena/baseline.md
```

Omit `--baseline-file` if there is no baseline, and `--seed` for a random seed. `init` fits the deck to the task (scoring order and flags in `ARENA init --help`), deals distinct cards, pairs round 1, and writes `arena.json` and `relevance.json`. Report the scorer used, what it kept, and any fallback in one line.

## Step 4: the loop

Drive the tournament with `ARENA next`. Every sub-agent phase follows the same pattern:

1. Run `ARENA prompts <phase>` to write one brief per job and list remaining jobs.
2. Run jobs in a **rolling pool** of at most `W` in flight (default 6), starting the next queued job as soon as one finishes. Each job is one `Agent` call in Claude Code (`subagent_type: general-purpose`) or `task` item in `omp` (omit `agent`, or `workpool` in `eval`):
   - `description`: `arena <job id>`
   - `prompt`: `Read <prompt path> and follow it exactly. It is your whole brief.`
3. When all jobs finish, run `ARENA next`. If any output is missing, `prompts` lists only the missing jobs; rerun them once. If a job fails twice, write the single line `NO OUTPUT` to each of its output files (`ARENA check <phase>` lists them) and continue. A missing attack counts as no attacks; a missing solution loses its match; a judge that fails twice gets a third fresh run (never judge a match yourself).

Phase sequence driven by `ARENA next`:

- **spawn** (once): every competitor writes its solution.
- Every round: **attack** (2/match) -> **defend** (2/match) -> **judge** (1/match) -> `ARENA collect` -> `ARENA advance`.
- **learn** (unless `--no-learn`): champion studies top eliminated competitors and verdicts, writes a ledger (`LEARN` / `DON'T LEARN`: `LOST`, `OFF-VISION`, `BLOAT`, `TASTE`, `CLASH`) and a rethink -> **probe** (runner-up + 1 eliminated competitor attack rethink) -> **refine** (champion concedes, rebuts, or drops borrowed parts) -> **recheck** (blind judge compares original vs refined; refined replaces champion only if it wins) -> `ARENA collect`.
- **final** (only with baseline): blind judge compares champion vs rejected answer -> `ARENA collect`.
- **DONE**: go to Step 5.

After each `advance`, report one line only (for example "Round 2 done: 25 of 100 left."). Never paste pairings, attacks, verdicts, or solutions into chat.

## Step 5: the result

Run `ARENA winner`. Read only the champion's solution file and learn ledger at the paths it prints. If `winner` reports a large scratch folder, offer `ARENA clean`. Output:

1. **The winning solution**, in full.
2. **Why it won**: short list of survived attacks from `winner`, plus its card on one line (reasoning mode + workflow + strategy).
3. **Rounds**: e.g. "4 rounds, 16 agents in, 1 left."
4. **What it learned / refused to learn**: one-line `LEARN` items (from whom, what), short tally of `DON'T LEARN` reasons, and recheck result (winner and margin; if original won, state the rethink did not survive scrutiny).
5. **Against the rejected answer** (if baseline): final check scores honestly; if the old answer scored higher, say so and show both.
6. **Record location**: path to the run folder.

If the solution edits project files, do not apply it; ask whether to apply or modify it.

## Rules for the orchestrator

- Never compete, attack, judge, or pick a winner. Use `collect` for judge decisions; use `record` only when the user asks to fix bookkeeping.
- Never paraphrase the task or add hints to a single agent's call; every brief comes from `prompts`.
- Do not read solutions, attacks, or verdicts during the run; use `next`, `status`, and `pairings`. Never choose what the champion learns.
- After context compaction or a user stop, resume with `ARENA status` then `ARENA next`.
- Run all `ARENA` commands from the `init` directory where `.arena/LATEST` lives.
- Sub-agents write only inside `.arena/`; report any writes outside it.
- Sub-agents never touch a live production site; put a local URL or build in `.arena/task.md` and mark production off limits.
- Templates (`references/prompts.md`) and `rubric.md` are frozen at `init`; edits mid-run affect only future runs.
- On `arena warn:` or `arena error:` stderr lines, keep going and report `ARENA log --level warn` one line each at the end.
- If the user says stop, stop immediately.
