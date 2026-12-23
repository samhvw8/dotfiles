---
name: interaction-craft
description: "Guides designing, auditing, and implementing interactive UI/UX mechanics: empirical interaction laws (FFitts, Steering, touch latency JNDs, Ovsiankina), classic HCI principles (Norman, Shneiderman, Raskin, Gestalt, Nielsen H1-H10), flow pitfalls (forms, checkout, onboarding, Back-button scroll, search/filters, loading/SWR), CSS/ARIA/component engineering (hit targets, safePolygon, CLS, zero-jump controls, scroll-lock, focus/Escape stacking, hybrid input, virtual tables), modern web/mobile & AI/agentic UI pitfalls (live feeds, optimistic rollback, inputmode/100dvh, streaming scroll yield, approval gates), CJK/IME ergonomics, EN/ZH/JA density calibration, and 5-tier ethical friction vs. dark-pattern compliance. Use when auditing or building interactive flows, forms, modals, menus, checkouts, mobile touch layouts, streaming AI UIs, CJK/IME inputs, destructive confirmations, or checking whether a UX law or usability sample-size rule holds up. Not for visual styling or design tokens (impeccable, frontend-design), copy/hooks/attention/pricing pages (attention-architecture), motion choreography (motion-graphics), or chart design (dataviz)."
---

# Interaction Craft

Treat interactive UI as constrained interaction engineering grounded in replicated physics, browser/OS specs, and regulatory floors—not UX folklore. Load only the reference file(s) the router names.

## The reply

Grades, check IDs, and internal cross-links are working material. The user sees concrete fixes, code, or ranked findings they can ship.

- **Lead with the deliverable or ranked findings.** Asked to build or fix: ship working markup/CSS/JS, state rules, or revised flow specs first, then brief rationale. Asked to audit or review: rank findings by user harm first, then give the concrete fix for each.
- **Rank by harm:** (1) legal/compliance red lines and data-loss or blocking defects (broken IME, broken Back, trapped focus, hidden fees), (2) flow abandonment and interaction-physics failures, (3) micro-craft polish. Never let a rule's evidence grade override real user harm.
- **Write each finding as:** exact defect (quoted code/spec or measured value), why it breaks for this user/device/script, and the concrete replacement.
- **Show no scaffolding.** Never emit grade letters (`S/A/B/H`), check IDs (`C1–C9`), or meta-phrases ("this skill"). Cite a standard (WCAG SC, statute, WebKit/Radix/AntD bug) or primary study only when it settles a compliance floor or overturns folklore the user's spec relies on.
- **State boundaries once.** Qualify proprietary benchmarks (e.g., Baymard lab averages) and note when a rule depends on script, device class, or task risk. Never invent metrics.

## Workflow

1. **Route.** Read only the reference file(s) that match the request.
2. **Diagnose structural failures before visual polish.** Fix broken forms/IME, navigation/Back, focus/Escape stacking, scroll-lock shifts, hidden fees, and compliance violations first—aesthetics cannot rescue severe usability defects.
3. **Calibrate to script, input modality, and reversibility.** Resolve EN vs. ZH/JA density, B2C checkout vs. expert B2B forms, mouse progressive enhancement vs. touch/keyboard baseline, read-loader dwell vs. instant mutation feedback, and confirmation tier by blast radius.
4. **Deliver concrete fixes** and run the matching internal checks silently before replying; fix every visible floor miss.

## Evidence grades

- **S**: normative standard, browser/OS spec, or binding regulatory enforcement. Pass/fail floor.
- **A**: replicated or meta-analytic empirical finding. Default.
- **B**: single study, proprietary UX-lab benchmark, or narrow sample. Use inside its stated boundary.
- **H**: practitioner engineering heuristic. Starting value; never call it research.

## Router

| Task | Read |
|---|---|
| Interaction laws, touch targets, latency thresholds, "is this UX law / sample-size rule real?" | [laws-and-evidence.md] |
| Forms, inline validation, onboarding/auth, navigation/Back, search/filters, checkout, loading/SWR | [flow-pitfalls.md] |
| Hit targets, `safePolygon`, CLS, zero-jump controls, scroll-lock, focus/Escape/portals, hybrid input, virtual tables, CJK/IME, EN/ZH/JA density & typography | [component-craft-and-ime.md] |
| Mode errors, microcopy, truncated IDs, live feeds, optimistic rollback, mobile touch (`inputmode`, `100dvh`, hover-only), AI streaming & approval gates | [modern-mobile-and-ai-ui.md] |
| Dark patterns, regulatory red lines (ROSCA/FTC/DSA/CNIL/MIIT), destructive confirmations, Undo/toasts, interactive UX reference sites | [ethical-friction-and-compliance.md] |

When a request spans multiple areas (e.g., CJK checkout form or dark-pattern modal audit), read every matching row.

**Sibling skills (defer rather than duplicate):**
- Visual styling, palettes, typography aesthetics, design tokens → `impeccable` or `frontend-design`
- Hooks, headlines, landing/pricing persuasion copy, video/audio attention → `attention-architecture`
- Animation physics, spring ODEs, choreography, motion video → `motion-graphics`
- Chart construction and data-visualization color scales → `dataviz`

## Internal checks

Run silently on every deliverable and fix misses before replying.

| ID | Check |
|---|---|
| C1 | **Evidence hygiene.** Never cite refuted folklore (`7±2` menu cap, `Zeigarnik` recall, `5`/`10±2 = 80%` sample guarantees, `400 ms` perceptual cliff, Aesthetic-Usability bug excuse, `Hoober 2013` static bottom-corner map). Flag any the user's spec relies on. |
| C2 | **Touch & pointer physics.** Targets `>=24×24 CSS px` AA floor (`44–48 dp` primary mobile), mobile controls in center/lower-center comfort zone, click/tap + keyboard baseline with hover intent strictly on `event.pointerType === 'mouse'`. |
| C3 | **Form & IME safety.** `"Reward early, punish late"` inline validation, adaptive sub-rule errors, persistent labels, never block paste/autofill. For CJK: ban HTML `maxlength`, gate mutations/counters/`onSearch` on `compositionstart -> compositionend`, guard Safari Enter (`keyCode === 229` or `timeStamp`), normalize full-width at submit, bind inline errors with static `aria-describedby` (never `aria-live`). |
| C4 | **Flow & state continuity.** Visible primary desktop nav, Back scroll/filter restoration (`history.pushState`), removable Applied Filter chips, upfront total price + top Guest Checkout, collapsed Address Line 2 & promo box, single Full Name, `MM / YY` expiry. |
| C5 | **Loading & CLS discipline.** `<100 ms` no loader; async reads `150–300 ms` delay + `200–500 ms` dwell; mutations `0 ms` pressed + immediate clear on settle; `pending` vs `fetching`; `requestToken` idempotency; explicit image dimensions; `inline-grid` + `tabular-nums` width lock; single-mechanism scroll-lock. |
| C6 | **Focus, keyboard & overlays.** `:focus-visible` (`>=3:1`), roving `tabindex` default, `<FloatingTree>` leaf-only Escape + focus restore, portal focus-trap check, `prefers-reduced-motion` progressive enhancement. |
| C7 | **Script & density calibration.** Match density to market/task (CJK structured density vs. Western funnels vs. elderly/novice simplicity); `確認画面` boundary; Japanese `~35–40` chars, `>=16 px`, `1.5–1.75` prose (`1.2–1.3` tables), zero synthetic italic, heading-only `word-break: auto-phrase`. |
| C8 | **Compliance & proportional friction.** Zero dark patterns (no pre-ticked charges, confirmshaming, drip fees, cancel mazes, asymmetric cookie walls, popup storms). Escalate destructive actions across 5 tiers; back transient Undo toasts with durable Trash/History (`WCAG 2.2.1`); never put errors in auto-dismissing toasts. |
| C9 | **State, mobile & AI/agentic safety.** Loud active modes (no double negatives or ambiguous `[Cancel]/[OK]`), no false affordances, middle-truncated IDs, zero-jump controls and live feeds (`"N new"` pill), explicit optimistic-UI rollback + pending-write guard, no hover-only critical actions, `100dvh`/`svh` + `inputmode`/`autocomplete`, and AI streaming scroll-yield (`"Jump to latest"`), live Cancel/Stop, cited uncertainty, and Approve/Cancel diff gates for irreversible side effects. |

[laws-and-evidence.md]: references/laws-and-evidence.md
[flow-pitfalls.md]: references/flow-pitfalls.md
[component-craft-and-ime.md]: references/component-craft-and-ime.md
[modern-mobile-and-ai-ui.md]: references/modern-mobile-and-ai-ui.md
[ethical-friction-and-compliance.md]: references/ethical-friction-and-compliance.md
