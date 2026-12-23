# Modern Web, Mobile & AI / Agentic UI Pitfalls

Load when auditing or building live feeds, optimistic mutations, truncated identifiers, timestamps, mobile/touch layouts, viewport/scroll mechanics, notifications, or streaming AI and agentic interfaces. Grades (`S`, `A`, `B`, `H`) live in [../SKILL.md](../SKILL.md).

## Contents
- State, microcopy & real-time pitfalls
- Mobile, touch & viewport pitfalls
- AI & agentic UI pitfalls

## State, microcopy & real-time pitfalls

| Pitfall | Failure Mode | Required Pattern & Boundary | Grade |
|---|---|---|---|
| **Mode errors (Raskin)** | Same key or gesture does two different things across silent states (e.g., typing inside a non-obvious edit mode, overwriting a live filter, losing edits on Escape). | Make active modes loud (persistent status bar, distinct border/tint, explicit `"Editing · Auto-saved"` pill) and prefer **modeless** inline actions or spring-loaded hold gestures over hidden toggled modes. | **A/H** |
| **Double negatives & ambiguous confirm labels** | `"Uncheck to disable notifications"` or modal `"Cancel subscription? [Cancel] [OK]"` causes users to invert their intent under time pressure. | Phrase checkboxes as positive opt-ins (`"Email me invoice alerts"`) and label every dialog button with its **concrete verb + object** (`"Keep plan"` / `"Cancel subscription"`). | **H/S** |
| **False affordances & dead clicks** | Underlining static non-link text, putting buttons' pill/shadow styling on read-only badges, or hiding click targets behind decorative overlays drives wasted taps and loss of trust. | Reserve underlines for links (except explicit heading anchors), keep static badges visually flat/non-elevated, and put `pointer-events: none` on purely decorative layers. | **H** |
| **Truncated identifiers (end ellipsis)** | `text-overflow: ellipsis` clips the unique trailing hash, UUID, version, or filename (`invoice_2026_04_client...`), turning sibling items into indistinguishable twins. | Use **middle truncation** (`invoice_2026…9f4a.pdf`) keeping prefix + unique suffix visible, plus 1-click full reveal (`title`/tooltip/popover) and a copy button. Never hide the only distinguishing characters. | **H** |
| **Live-feed scroll jumps** | Prepending incoming events/messages directly at the top shifts the viewport while the user is reading, breaking place and causing misclicks on shifted buttons. | Anchor the user's scroll position when scrolled away from the top/edge; show a non-intrusive `"N new items · Jump to latest"` pill instead of yanking the feed. | **H** |
| **Optimistic UI silent rollback** | Assuming server success, clearing the input, and silently reverting when the network fails destroys user input without explanation. | Keep the user's draft payload in state, mark the item pending, and on failure show an explicit error banner with `"Retry"` and `"Restore draft"`—never silently delete text. Add a `beforeunload` / pending-write exit guard while mutations are in flight. | **H** |
| **Relative-time & timezone ambiguity** | Showing only `"2 days ago"` or `"3:00 PM"` obscures exact audit dates, billing cutoffs, and cross-timezone collaboration. | Pair relative labels with an exact ISO/local timestamp + timezone offset on hover/focus (`2026-04-12 15:04 UTC+7`), and show absolute timestamps by default in audit logs, invoices, and schedules. | **H** |

## Mobile, touch & viewport pitfalls

| Pitfall | Failure Mode | Required Pattern & Boundary | Grade |
|---|---|---|---|
| **Hover-only actions** | Edit/Delete/Copy icons set to `opacity: 0` until `:hover` are invisible and unreachable on touchscreens and clumsy for keyboard users. | Render critical actions persistently visible (or behind an explicit visible `"⋯"` menu button on every row). Use `:hover` only as a visual enhancement inside `@media (hover: hover) and (pointer: fine)`—never as the sole discovery gate. | **S/H** |
| **Sticky chrome bloat & `100vh` clipping** | Oversized fixed headers/footers/banners plus CSS `100vh` clip bottom CTAs behind mobile browser URL bars and hide keyboard-focused elements. | Prefer dynamic viewport units (`100dvh` for active sheets, `100svh` for hero minimums), keep persistent chrome minimal, and set `scroll-padding-top` / `scroll-padding-bottom` so focused controls are never obscured (WCAG 2.2 SC 2.4.11 Focus Not Obscured). | **S** |
| **Scroll hijacking & nested scroll traps** | Overriding wheel/scroll velocity or stretching an interactive map/iframe full-width traps touch scrolling inside the widget. | Never hijack native document scroll physics. On embedded maps/charts, require a two-finger gesture or explicit click-to-interact overlay on touch, with visible scroll escape margin around the frame. | **H/S** |
| **Auto-rotating carousels** | Slides advancing every few seconds interrupt reading, trigger unintended taps, and fail accessibility for slow readers or screen-reader users. | Prefer static grids or user-driven horizontal scrollers with edge peek. If auto-rotation is required for more than 5 seconds, provide a visible **Pause / Stop / Hide** control and stop rotation on focus or hover (WCAG 2.2 SC 2.2.2). | **S** |
| **Wrong mobile virtual keyboard** | Using plain `<input type="text">` for OTPs, phone numbers, emails, or decimal amounts forces slow keyboard switching and drops OS autofill. | Set `inputmode` (`"numeric"`, `"decimal"`, `"tel"`, `"email"`, `"search"`), `enterkeyhint` (`"next"`, `"done"`, `"send"`, `"search"`), and standard `autocomplete` tokens (`"one-time-code"`, `"email"`, `"cc-number"`). | **S/H** |
| **Swipe vs. OS edge-back collisions** | Custom horizontal swipe gestures starting within `~20 px` of screen edges trigger iOS/Android system Back navigation instead of app actions. | Keep horizontal swipe handlers inside a safe central inset (`>=24 px` from left/right edges), avoid conflicting horizontal carousels under edge-swipe drawers, and always offer a tap button equivalent. | **H/S** |
| **Alert fatigue & fake red dots** | Treating marketing promos, feature hints, and minor sync logs as red numeric badges trains users to ignore critical failures and security alerts. | Reserve high-salience red badges and modal interruptions strictly for actionable, time-sensitive, or destructive items. Route passive announcements to an inbox or muted changelog. | **H** |

## AI & agentic UI pitfalls

| Pitfall | Failure Mode | Required Pattern & Boundary | Grade |
|---|---|---|---|
| **Streaming auto-scroll hijack** | Force-scrolling to the bottom on every streamed token prevents users from reading earlier paragraphs or code blocks while generation continues. | Auto-scroll **only** when the user is already pinned near the bottom (`~32–48 px` threshold). The moment the user scrolls up, yield scroll control immediately and show a floating `"Jump to latest"` pill; never fight the user's wheel or touch input. | **H** |
| **Blank prompt-box paralysis** | An empty text area with `"Ask anything…"` hides what tools, formats, and data sources the agent can actually read or mutate. | Seed 3–5 concrete starter prompts/chips showing real scope, expose attached context pills clearly, and state known limits (e.g., `"Read-only · does not edit files"`). | **H** |
| **Black-box latency without Cancel** | Long multi-step reasoning or tool runs with a bare spinner and no stop button feel frozen and burn user patience and quota. | Stream concise step status (e.g., `"Reading 3 files…"`, `"Running tests…"`), show elapsed time or rough step count, and provide an immediately responsive **Stop / Cancel** button that aborts generation cleanly while preserving partial output. | **H** |
| **Uncalibrated confidence & ungrounded citations** | Confident prose without sources or uncertainty markers encourages over-reliance on hallucinated numbers, APIs, or citations. | Attach verifiable inline source links/quotes to factual claims, distinguish retrieved facts from model estimates, and visually label low-confidence or unverified outputs (`"Unverified"`, `"Estimate"`). | **H** |
| **Irreversible side-effect execution** | Letting an agent send emails, delete records, push code, or spend money automatically without showing the exact payload violates user control and recoverability. | Gate irreversible or external side effects behind an explicit **Approve / Cancel diff preview** showing exact target, parameters, and blast radius—matching the 5-tier confirmation matrix in [ethical-friction-and-compliance.md]. | **H/S** |
| **Context loss & non-editable agent outputs** | Treating generated plans, queries, or code as opaque locked blobs forces users to re-prompt from scratch to tweak one detail. | Render editable artifacts/drafts inline, preserve user edits across follow-up turns, and display active context/attachments so users can remove stale files before regenerating. | **H** |

[ethical-friction-and-compliance.md]: ethical-friction-and-compliance.md
