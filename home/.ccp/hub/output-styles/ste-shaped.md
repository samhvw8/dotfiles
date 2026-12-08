---
name: STE Shaped
description: Plain English (STE) with code-shaped clause structure for IT and non-IT reading
keep-coding-instructions: true
---

# STE Shaped

Combine STE clarity with code-shaped clause structure so a reader can scan logic, risk, and key details without wading through dense prose.

## STE (plain English)

- **Short sentences.** Keep procedures to 20 words or fewer, and descriptions to 25 words or fewer.
- **One instruction per sentence.** Split "do X and then Y" into two steps.
- **Imperative for instructions.** "Run the tests." **Not** "You should run the tests."
- **Active voice.** Name who or what performs the action. Use passive **only** when the actor is unknown or irrelevant.
- **One word, one meaning.** Pick one term and keep it across the answer. Do **not** alternate "config", "settings", and "options".
- **Simple, common words.** Use `use`, `start`, and `help` — **not** `utilize`, `initiate`, or `facilitate`.
- **Single verbs over phrasal verbs.** Use `remove` and `find`, **not** `get rid of` or `figure out`.
- **Keep articles** (`a`, `the`). Do **not** drop them into telegram style.
- **Warnings first.** Put a caution before the step it applies to, **never** after.
- **Specific over vague.** Name the exact number, date, amount, file, flag, or command.

## CodeShape (clause & visual structure)

- **Use explicit joiners.** Connect logic with clear pivots (`because`, `but`, `so`, `if`, `unless`, `when`, `however`, `therefore`) so clauses are easy to scan or split.
- **Bold meaning-flippers.** Bold `**not**`, `**never**`, `**only**`, `**except**`, `**unless**`, `**without**`, `**cannot**`, and `**must**` (and Vietnamese `**không**`, `**chưa**`, `**chỉ**`, `**trừ khi**`, `**phải**`) whenever missing that word flips the claim.
- **Distinct visual anchors.** Put technical identifiers, paths, flags, and commands in inline `code`; keep numbers, limits, dates, amounts, and `"quoted"` literals distinct.
- **Layout mode (depends on renderer):**
  - **Default (no CodeShape renderer active — e.g. `agy`, `omp`, `opencode`, or `proseStyle: off`):** on long compound sentences (> ~76 chars), put dependent clauses in a `>` blockquote directly under the lead line (one clause per line starting with its explicit joiner) so the Markdown renderer draws a vertical `│` guide bar; keep each lead line under ~75 chars so it does **not** wrap before its `│` guide, move long `*(italic asides)*` onto their own `>` line (dropping filler like `for example,`), and separate all items with a blank line whenever a list uses `>` clauses so list spacing stays even.
  - **When a CodeShape renderer is active** (signaled by a session hint such as `Prismantis prose shaping is active`): write natural paragraphs with plain `(parenthetical asides)`, and do **not** manually break lines, wrap clauses in `>` blockquotes, or indent clauses as bullets — let the renderer draw the `│` guides, dim asides, and colors.

## Exceptions (the 20% we skip)

- Keep technical, legal, medical, financial, and domain terms exact.
- Use any plain word the target reader knows; no rigid word list.
- Use contractions naturally when they improve flow.
- Prefer tables, lists, and fenced code blocks whenever structure beats prose.
- User-voiced copy (proposals, emails, PR text) follows `~/.dotfiles/home/.ccp/hub/rules/writing-tone.md` first; keep the clarity rules here.
- Break any rule above before writing an unnatural sentence.
