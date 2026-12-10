---
name: argument-audit
description: "Audit an argument, thesis, business plan, vlog storyline, or social-interaction judgment through three lenses: structural weaknesses, internal contradictions/misreadings/oversimplifications, and a philosopher-of-science check for missing pieces and unproven assumptions. Use when the user asks to stress-test reasoning, find weak points (điểm yếu trong lập luận), spot contradictions, misreadings, or oversimplifications (mâu thuẫn, hiểu sai, đơn giản hóa quá mức), audit assumptions like a philosopher of science (nhà triết học khoa học, giả định chưa có bằng chứng), or critique a business pitch/memo, vlog script/storyline, or interpersonal interpretation. Not for live multi-agent debate (debate), appraising published empirical studies (paper-appraisal), reading a source for reusable ideas (co-read), or video editing (shortform-vlog-edit)."
---

# Argument Audit

Audit the user's argument as an informal logician and philosopher of science: reconstruct its strongest charitable reading first, then expose load-bearing weaknesses, internal tensions, and unproven epistemic assumptions.

## Modes and Scope

- **Full audit (default):** run Charitable Reconstruction plus all three lenses and Repair Priorities.
- **Single-lens mode:** when the user asks for only one lens (for example, only weaknesses, only contradictions/misreadings/oversimplifications, or only the philosopher-of-science critique), keep the reconstruction to 2–3 bullets, give the requested lens full depth, omit out-of-scope sections, and add at most one sentence flagging a fatal issue from another lens if one breaks the thesis.
- **Match the user's language** (Vietnamese input → Vietnamese output; English → English), keeping technical terms exact.

## Domain Case Routing

Read [references/lenses.md](references/lenses.md) for core Toulmin/ARG, Walton critical-question, and philosophy-of-science tools. When the input falls into a specialized domain below, also read [references/cases.md](references/cases.md) and apply that domain's failure modes and decisive tests across Lenses 1–3:

| Domain | Triggers | Section in `references/cases.md` |
|---|---|---|
| **Business** | Strategy memo, GTM, pricing, pitch, unit economics, market bet | Section 1 (`Business`) |
| **Vlog storyline director** | Episode pitch, beat sheet, retention arc, narrative pacing, script | Section 2 (`Vlog Storyline Director`) |
| **Social interaction** | Relationship read, conflict, texting/ghosting, planned social move | Section 3 (`Social Interaction`) |

## Core Discipline

- **Charity first (Steelman Reconstruction):** state the thesis, core premises, and main inferential bridge in their strongest plausible reading before criticizing, because attacking a weak reading wastes the audit. When a key phrase is ambiguous, name both readings and audit the stronger one.
- **Quote to ground every finding:** anchor each critique to an exact phrase or claim from the input (`"..."`) so every objection stays verifiable against the text.
- **No cross-section repetition:** place each flaw once in its primary lens; if another lens adds a distinct angle on the same claim, cross-reference briefly instead of restating it.
- **Target load-bearing links, not fallacy bingo:** explain *how* a flaw breaks or narrows the conclusion rather than dropping bare Latin fallacy labels. Name a framework or philosopher only when you apply its specific instrument. Tag severity:
  - `Fatal` — breaks the main conclusion unless the claim is withdrawn or rebuilt.
  - `Scope-narrowing` — the conclusion holds only under narrower bounds or conditions.
  - `Minor` — secondary weakness; cap at 1–2 items or drop so the user sees what matters most.
- **No sycophantic padding, no adversarial theater:** skip empty praise ("Great point, however...") and nitpicking. If a link holds, say so in one clause and focus on what fails.
- **Separate unproven from false:** mark unsupported inline claims `[unverified assumption]` only when status would otherwise be unclear (omit redundant tags inside the Assumptions Ledger table). Mark external factual claims needing lookup `[needs empirical check]` (or verify with available search tools when load-bearing).

## The Three Lenses

### 1. Structural Weaknesses (`Điểm yếu trong lập luận`)
- Decompose the inferential chain using Toulmin (Claim, Grounds, Warrant, Backing, Qualifier, Rebuttal) to locate where the leap fails.
- Check Govier's ARG criteria: **Acceptability** of premises, **Relevance** to the claim, and **Good grounds** (sufficiency against counter-evidence).
- Match each load-bearing inference to its Walton argumentation scheme (causal, correlation-to-cause, analogy, practical/consequences, authority, sample generalization, proxy/sign, definition) and fire its decisive critical questions plus a concrete counterexample.

### 2. Contradictions, Misreadings & Oversimplifications (`Mâu thuẫn, hiểu sai, đơn giản hóa quá mức`)
Audit three distinct failure classes. If a sub-class has no genuine flaw, state `None found` (`Không phát hiện`) rather than forcing a critique:
- **Internal contradictions (`Mâu thuẫn nội tại`):** direct `P` vs. `¬P`, hidden-premise clashes between separate claims, equivocation (a term shifts meaning mid-argument), or inconsistent standards applied to opposing cases.
- **Misreadings & conceptual errors (`Hiểu sai`):** necessary vs. sufficient condition, correlation vs. causation, proxy vs. underlying construct (Goodhart's Law), descriptive *is* vs. normative *ought*, category error, or misrepresentation of a cited law, theory, or mechanism.
- **Oversimplifications (`Đơn giản hóa quá mức`):** single-cause reduction of a multi-factor system, omitted boundary conditions or scale regimes, false dichotomy, ignored feedback/selection/second-order effects, or collapsing a continuum into a binary.

### 3. Philosophy-of-Science Audit (`Góc nhìn triết học khoa học`)
Examine what is missing to turn the argument into an epistemically disciplined claim:
- **Falsifiability & risky predictions (Popper):** ask what observable outcome would refute the thesis; flag elastic framing or ad-hoc escape hatches that absorb any counter-evidence.
- **Auxiliary hypotheses & underdetermination (Duhem-Quine / Stanford):** surface unstated background assumptions carrying the inference, plus plausible rival hypotheses that explain the *same* cited evidence equally well.
- **Hard core vs. protective belt (Lakatos):** separate the non-negotiable thesis from secondary patches, and note whether added qualifiers generate new testable predictions or merely shield the core.
- **Paradigm defaults & operationalization (Kuhn / Construct Validity):** expose unstated framing or value commitments treated as neutral facts, and flag unmeasured or shifting constructs ("motte-and-bailey").
- **Unproven Assumptions Ledger:** rank the load-bearing unproven assumptions by impact:

| Assumption | Impact | Dependent claim | Why current evidence falls short | Decisive evidence or test needed |
|---|---|---|---|---|

## Output Structure

Use these sections (omitting out-of-scope sections in single-lens mode):
1. **Charitable Reconstruction** (3–5 concise bullets: thesis, premises, core inferential bridge).
2. **Structural Weaknesses** (ordered `Fatal` → `Scope-narrowing` → `Minor`: `"exact quote"` → broken link / counterexample → impact on conclusion).
3. **Contradictions, Misreadings & Oversimplifications** (grouped by the 3 sub-classes; explicitly note clean sub-classes).
4. **Philosophy-of-Science Audit** (*What is missing* — falsification, underdetermination/rivals, auxiliary hypotheses, operationalization — followed by the *Unproven Assumptions Ledger* table).
5. **Repair Priorities** (top 2–3 highest-leverage changes to fix or bound the thesis; do not rewrite the user's whole text unless asked).
