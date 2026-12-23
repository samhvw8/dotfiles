# Ethical Friction, Dark-Pattern Compliance & Reference Sites

Load when reviewing pricing/subscription dark patterns, cancellation flows, consent dialogs, popup storms, destructive-action confirmations, Undo/toasts, or pointing users to verified interactive UX learning resources. Grades (`S`, `A`, `B`, `H`) live in [../SKILL.md](../SKILL.md).

## Contents
- Binding dark-pattern regulatory red lines
- Five-tier proportional ethical-friction and destructive-confirmation matrix
- Verified live diagnostic and interactive learning references

## Binding dark-pattern regulatory red lines

Dark-pattern enforcement carries nine- and ten-figure penalties today (**S**). Never trade compliance for short-term conversion—even though mild dark patterns lift signups `>2×` silently (and aggressive ones `~4×` with backlash, Luguri & Strahilevitz JLA 2021), drip pricing lifts spend `~21%` (Blake et al. NBER w25186), and user awareness fails to protect people (Bongard-Blanchy DIS 2021).

### Active statutes and confirmed enforcement baselines
- **US — ROSCA, FTC Act §5, and FTC Junk Fees (`16 CFR 464`, live-event tickets & short-term lodging):**
  - **Amazon Prime (`$2.5B`, Sept 2025):** `$1B` civil penalty + `$1.5B` consumer redress (`~35M` consumers) over the multi-step "Iliad" cancellation maze and confirmshaming decline buttons (explicitly enjoined copy such as `"No, I don't want Free Shipping"`).
  - **Adobe (`$150M`, Mar 2026):** `$75M` civil penalty + `$75M` free services under ROSCA over hidden 50% Early Termination Fees and obstructed subscription cancellation.
  - **Epic Games (`$245M`, Mar 2023):** refunds for confusing single-tap purchase layouts and retaliating against chargebacks.
  - **Click-to-Cancel rule status:** The 8th Circuit vacated the 2024 Click-to-Cancel rule on July 8, 2025, and the FTC unanimously submitted a revival draft ANPRM on January 30, 2026. **Vacatur does not soften enforcement:** ROSCA, FTC Act §5 (general e-commerce/SaaS drip pricing & deceptive billing), state ARLs, and `16 CFR 464` (live-event tickets & short-term lodging) remain actively enforced.
- **EU / France — EU DSA Art. 25, EU CRD Art. 22, GDPR / EDPB 03/2022, and CNIL Art. 82:**
  - **Cancellation parity & explicit opt-in:** `EU DSA Art. 25(3)` requires cancellation to be no harder than subscribing; `EU Consumer Rights Directive Art. 22` bans pre-ticked boxes for extra payments.
  - **CNIL Sept 2025 fines:** **Google `€325M`** and **SHEIN `€150M`** under French DPA Art. 82 for disguised inbox ads and asymmetric cookie consent/refusal flows.
  - **Empirical context:** `11.1%` of 11K shopping sites used dark patterns (Mathur CSCW 2019), and only `11.8%` of top 10K UK sites complied with GDPR cookie consent rules (Nouwens CHI 2020).
- **China — MIIT Notice 26:**
  - **Modal storms & shake-to-jump ads:** Never stack uncoordinated cross-team startup modals or default-on shake-to-jump ad triggers; route overlays through one session **Popup Scheduler**.

### Non-negotiable design bans
1. **No pre-ticked boxes** for recurring billing, paid add-ons, or optional consent (`ROSCA`, `FTC Act §5`, `EU CRD Art. 22`).
2. **No confirmshaming** decline labels (replace guilt copy with neutral `"No thanks"` / `"Keep current plan"`).
3. **No cancellation mazes or hidden ETFs:** disclose renewal, trial conversion, and fees before payment; match cancel ease to signup ease in the same channel.
4. **No drip pricing:** fold mandatory fees into the upfront displayed price (`FTC Act §5` generally; `16 CFR 464` specifically for live-event tickets & short-term lodging).
5. **No asymmetric consent/refusal dialogs:** make `"Reject all"` visually equivalent and equal-click to `"Accept all"` (`EDPB 03/2022`).

## Five-tier proportional ethical-friction and destructive-confirmation matrix

Ethical friction shifts users from System 1 autopilot to System 2 reflection strictly in proportion to **irreversibility and blast radius**. *(Treat lab beneficial-friction effect sizes—e.g., Ruiz et al. 2024 `n=15/arm` with a `2.6×` exposure confounder, Mejtoft 2019 `N=15`, Cox et al. 2016 conceptual LBW—as directional mechanism support, not mature meta-analytic constants.)*

| Tier | Action Profile | Required Pattern | Hard Guardrail |
|---|---|---|---|
| **1. Routine Reversible** | Frequent, fully reversible in backend (delete/archive list row, email, item) | **Zero modal:** execute immediately + Undo snackbar + **durable Trash / Activity Log** | **WCAG 2.2 SC 2.2.1 (S):** auto-dismissing 5 s Undo toasts are compliant **only** when a persistent non-timed recovery path exists (Trash, Version History, Activity Log). **Never put errors in auto-dismissing toasts**—use persistent inline/top banners. |
| **2. Medium Rework** | Annoying accidental slip, recoverable with manual effort | **Inline spatial guardrail:** tuck inside overflow menu (`⋮` → Delete) below a visual divider (2 deliberate clicks) | Avoid routine modals that train `"click → OK"` habituation blindness. |
| **3. High / External Side-Effect** | Rare, irreversible, or crosses system boundary (send broadcast, charge payment, revoke API key, delete invoice) | **Specific Confirmation Modal:** state the exact object and consequence; pair specific verb buttons (`"Delete invoice"` / `"Keep invoice"`) | **Never** label buttons `"OK"`/`"Yes"`, and **never** set the destructive button as the Enter-key default. |
| **4. Catastrophic / Cascading** | Destroys nested resources (repo, database, workspace, billing history) | **Danger Modal + Blast-Radius Counts + Type-to-Confirm unique entity name** (e.g., `org/repo` or workspace slug) | Keep submit `disabled` until exact unique entity match; avoid generic `"DELETE"` boilerplate everywhere; gate tenant/workspace wipes by owner role + fresh re-auth and archive statutory billing/tax records separately instead of hard-deleting them. |
| **5. High-Regret Purge** | Account/workspace deletion or outbound send delay | **Cooling-Off Window / Scheduled Purge** | Stop billing and public exposure **immediately**; show exact restore deadline (never disguise a cooling-off window as a covert cancellation barrier). |

## Verified live diagnostic and interactive learning references

Point users here when they want interactive demos, teardown examples, or flaw-detection drills (verified live):

- **Laws, teardowns & anti-patterns:** `https://baymard.com/ux-benchmark` (344 e-commerce UX benchmarks), `https://www.deceptive.design/` (dark-pattern taxonomy), `https://uxmyths.com/` (research-debunked UX myths), `https://growth.design/case-studies` (good vs. bad flow teardowns), `https://builtformars.com/` (real-app UX friction bites), `https://goodui.org/` (A/B-tested UI patterns), `https://www.nngroup.com/articles/ten-usability-heuristics/`, `https://humanebydesign.com/`.
- **Interactive law & craft playgrounds:** `https://www.ui-skills.com/playbook` (CLS, 44 px targets, nested radii, tabular nums), `https://laws-of-ux-examples.pagepost.app/` (21 before/after UX law apps), `https://www.userinterface.wiki/laws-of-ux` & `/demo`, `https://uxcanon.com/` (copyable HTML/CSS/JS patterns), `https://ux.center/en/laws-of-ux/` (laws paired with primary studies incl. 2025 Zeigarnik meta-analysis), `https://www.sinhaankur.com/framework/`.
- **Flaw-detection & craft drills:** `https://marmelab.com/ux-quest/` (open-source UX flaw detection game), `https://uxuiopen.com/play` (Dark Pattern Detective, Test Flight), `https://userinyerface.com/` (hostile UI form anti-pattern benchmark), `https://cantunsee.space/` (right-vs-wrong UI polish quiz), `https://method.ac/` (KernType/ShapeType/Color/Bézier).
