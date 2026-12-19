# Argument Audit Lenses Reference

## Contents
- [1. Toulmin & Govier ARG Diagnostic Map](#1-toulmin--govier-arg-diagnostic-map)
- [2. Walton Argumentation Schemes & Critical Questions](#2-walton-argumentation-schemes--critical-questions)
- [3. Contradiction, Misreading & Oversimplification Signal Patterns](#3-contradiction-misreading--oversimplification-signal-patterns)
- [4. Philosophy-of-Science Epistemic Toolkit](#4-philosophy-of-science-epistemic-toolkit)
- [5. Evidence Standard by Claim Type](#5-evidence-standard-by-claim-type)

---

## 1. Toulmin & Govier ARG Diagnostic Map

Use Toulmin to locate *where* an inference breaks, and Govier's ARG criteria (Acceptability, Relevance, Good grounds) to diagnose *why*.

| Toulmin Component | ARG Criterion | Diagnostic Question | Typical Repair |
|---|---|---|---|
| **Grounds** (data, observations) | Acceptability | Are the cited facts accurate, representative, and non-cherry-picked? | Replace anecdote or proxy with direct, representative measurement |
| **Warrant** (inference rule) | Relevance & Sufficiency | Does the bridge from Grounds to Claim hold generally, or only in special cases? | State the exact mechanism or missing causal link |
| **Backing** (support for warrant) | Acceptability | What empirical or theoretical support justifies the warrant itself? | Cite comparative evidence or mechanism rather than asserting the rule |
| **Qualifier** (certainty/scope) | Sufficiency | Does the claim say "always / 80% / proves" when evidence supports "sometimes / in context X"? | Downgrade universal/deterministic quantifiers to bounded claims |
| **Rebuttal** (defeaters) | Sufficiency | Which plausible counter-conditions, costs, or exceptions were omitted? | Add explicit boundary conditions and regime limits |

---

## 2. Walton Argumentation Schemes & Critical Questions

Identify the primary reasoning scheme behind a load-bearing claim and fire its decisive critical questions.

| Scheme | Structure | Decisive Critical Questions |
|---|---|---|
| **Cause-to-Effect / Mechanism** | `A` happens; `A` causes `B`; therefore `B` | 1. How strong is the causal link vs. countervailing forces? 2. What intervening conditions must hold for `A` to produce `B`? 3. Could second-order feedback reverse or dampen `B`? |
| **Correlation-to-Cause** | `A` and `B` co-occur; therefore `A` causes `B` | 1. Is a third confounder or selection process driving both `A` and `B`? 2. Could causality run `B -> A`? 3. Is the sample large and controlled enough to rule out coincidence? |
| **Analogy** | Case `X` resembles `Y` and has `P`; therefore `Y` has `P` | 1. Does `X` resemble `Y` on the *causally relevant* dimensions (scale, incentives, constraints)? 2. What structural differences defeat the transfer? |
| **Practical Reasoning / Consequences** | Doing `A` brings `G` (or avoids bad `B`); do `A` | 1. Are there cheaper/safer ways to reach `G`? 2. What side effects or downstream costs outweigh `G`? 3. Is `A` feasible without breaking another requirement? |
| **Expert Opinion / Authority** | Authority `E` or theory `T` holds `P`; therefore `P` | 1. Does `E` actually assert `P` under these conditions (or is `T` misquoted)? 2. Are credible peers/evidence divided on `P`? |
| **Generalization from Sample** | Observed cases `S` have `P`; therefore class `C` has `P` | 1. Is `S` too small (`N=1`) or biased (survivorship, self-selection) to represent `C`? 2. What sub-groups inside `C` behave differently? |
| **Sign / Proxy Indicator** | Proxy `M` rises; `M` signals `Q`; therefore `Q` rose | 1. Can `M` rise without `Q` rising (Goodhart distortion, volume vs. net value)? 2. What does `M` systematically omit (cost, rework, defect rate)? |
| **Classification / Definition** | `X` meets definition `D`; therefore label/rule `L` applies | 1. Is `D` stipulated arbitrarily or shifted mid-argument? 2. Does `X` sit in a borderline or mixed regime where `L` misfires? |

---

## 3. Contradiction, Misreading & Oversimplification Signal Patterns

### Internal Contradictions
- **Direct clash (`P` and `¬P`):** explicit claims in the same text require incompatible states of the world.
- **Hidden-premise clash:** premise `A` relies on a mechanism or capability that conclusion `B` proposes to eliminate (for instance, cutting foundational training while assuming future experts retain foundational mastery).
- **Equivocation:** one key word ("productivity", "velocity", "focus", "replace") carries a narrow operational sense in the premise and a broad sense in the conclusion.
- **Double standard:** demanding strict proof or zero failure from an alternative while accepting anecdotes or proxies for the preferred position.

### Misreadings & Conceptual Errors
- **Proxy-construct collapse (Goodhart's Law):** treating an easy-to-count output (PRs merged, lines of code, screen hours) as identical to the underlying goal (delivered value, cognitive health).
- **Descriptive-to-normative leap (Is-Ought):** treating an observed empirical tendency (Conway's Law, current industry practice) as an unbreakable prescription.
- **Necessary vs. sufficient confusion:** assuming one enabling factor guarantees an outcome, or one failure mode proves universal impossibility.
- **Theory distortion:** citing a named law, biological mechanism, or study while flipping its direction, stripping its scope conditions, or replacing a nuanced model with folk science.

### Oversimplifications
- **False dichotomy / omitted middle:** forcing a binary choice between extremes (such as 10-person monolith vs. 1,000-person microservices) while ignoring intermediate architectures or hybrids.
- **Regime-limit blindness:** extrapolating linearly across orders of magnitude, timescales, or adoption curves without checking phase transitions, bottlenecks, or diminishing returns.
- **Selection & survivorship bias:** judging a strategy only by visible winners (Google, Netflix) or a single failed transition without counting silent failures or transition confounders.
- **Feedback & Jevons effects:** assuming lower unit cost or higher speed leaves total demand, verification load, and system complexity unchanged.

---

## 4. Philosophy-of-Science Epistemic Toolkit

- **Popper (Falsifiability & Risky Predictions):** Ask *"What concrete, observable evidence would force you to abandon or revise this claim?"* If every failure can be explained away after the fact ("they didn't split services right", "they didn't detox hard enough"), the thesis is insulated from refutation.
- **Duhem-Quine (Auxiliary Hypotheses):** Empirical claims never face tests alone; they rely on a web of background assumptions (measurement validity, stable environment, constant definitions, absence of confounders). Expose the silent auxiliaries doing the real work so the user sees which specific link fails.
- **Underdetermination & Unconceived Alternatives (Stanford):** List 2–4 distinct rival hypotheses that fit the *exact same* evidence cited by the user. If the user's data cannot discriminate between their hypothesis and a rival, the data does not yet earn the conclusion.
- **Lakatos (Hard Core vs. Protective Belt):** Distinguish the central claim the user refuses to give up from the secondary caveats protecting it. Check whether added caveats generate *new* testable predictions (progressive) or merely patch holes post-hoc (degenerating).
- **Kuhn & Framing Defaults:** Surface unstated paradigm commitments—such as assuming short-term speed defines engineering quality, or treating one cultural norm as biological baseline.
- **Operationalization & Motte-and-Bailey:** Check whether abstract terms ("replace", "pay off", "reset dopamine", "deep focus") have measurable criteria. Flag switches between a bold, hard-to-defend claim (the bailey) and a trivial truism (the motte) when challenged.

---

## 5. Evidence Standard by Claim Type

When filling the **Decisive evidence or test needed** column of the Unproven Assumptions Ledger, match the standard to the claim type:

| Claim Type | Weak / Insufficient Evidence | Convincing Evidence Standard |
|---|---|---|
| **Causal** (`X` causes `Y`) | Single case (`N=1`), correlation, before/after anecdote without controls | Controlled comparison (RCT, quasi-experiment, diff-in-diff) isolating `X` from confounders and ruling out reverse causation |
| **Predictive** (`X` will happen in `T` years) | Linear extrapolation of early adoption or unit-cost drop | Longitudinal trend across representative cohorts + bottleneck/constraint analysis + explicit falsification threshold |
| **Comparative / Threshold** (`A` beats `B` below threshold `K`) | Extremes comparison (`N=10` vs `N=1000`) or survivorship examples | Stratified comparison across intermediate regimes controlling for team skill, domain complexity, and transition cost |
| **Mechanistic** (how `X` produces `Y`) | Folk metaphor ("depletes / resets chemical Z") | Direct physiological/behavioral measurement of intermediate states plus intervention specificity (dose-response, placebo/active control) |
| **Normative / Policy** (should stop teaching `X` / must avoid `Y`) | Single-variable efficiency argument | Trade-off analysis covering downstream second-order costs, counterfactual alternatives, and explicit value weights |
