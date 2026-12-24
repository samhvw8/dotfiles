# Reports and PRs

**Scope:** proposals, stakeholder pitches, work reports (final chat reply or
written HTML report), and PR descriptions. PR text and user-voiced pitches also
follow [writing-tone.md](writing-tone.md).

## Proposals & stakeholder pitches

- **Local HTML for the user first; pitch leadership before sharing a doc.**
  Always build the local HTML report for the user first so they can compare all
  options side by side. When pitching leadership or external stakeholders, send
  a short plain-text chat message first with **no link**, strictly `1–3`
  bullets (`max 5`): core ask, business or operational impact, and risk stated
  as *"if we don't do it, what will happen, and when"*. Share or publish the
  stakeholder proposal doc only after the core direction is agreed.
- **Short and concise, leader-first.** Keep leadership proposals and reports
  short, concise, and scannable — **never** verbose. Open with the same `1–3`
  bullet summary and decision box, then keep the body tight to only what is
  needed to decide (brief why, concise option or Before/After comparison, and
  concrete next step/open decisions). Cut filler and keep raw technical audits
  or `file:line` evidence out of the main body (only in a compact appendix or
  separate engineering reference when needed).

## Pull request descriptions

- **Decision-first, plain English.** Typical length is `150–300` words (not
  counting images, diagrams, or code blocks). Use short sentences, active voice,
  and one term per meaning. Never name the writing style. Include only sections
  that apply:
  - **`Decision:`** recommended action (`merge`, `hold`, `draft`) plus a
    1-sentence user-visible outcome and ticket ID.
  - **`Why it happened:` / `Why it matters:`** plain cause and user impact.
    Keep risk-of-inaction framing for leadership pitches, **not** PR bodies.
  - **`What changed:`** the single rule or source of truth added or unified.
  - **Honest boundaries** *(when relevant)*: `Not covered`, `Kept on purpose`,
    `Accepted trade-off`, `Known gap`, or `Difference from earlier version`.
  - **`Checks:`** prove the new test **fails on `main`** and passes here, plus
    real built-app/DB/CLI proof in plain words (no test-framework jargon).
  - **Before and after:** plain headers (`| Before (\`main\`) | After |` — no
    raw commit SHAs or branch names), same input, with descriptive `alt` text on
    images (for example `alt="Before: page shows 19 bugs found"`).
  - **`Next step:`** merge order (if any) and a concrete post-deploy smoke test.
  - **Links:** ticket URL and live deploy-doc URL only. Omit boilerplate
    (`Review:` lines, `Base branch:` lines, `"pending"` placeholders, and
    internal requirement codes).
- **Diagrams.** Generate every diagram or chart for a report file or PR with
  `eleganchart` / `/statechart` (default deterministic layout) or the
  `diagram-design` skill — never hand-write raw `<svg>` layout coordinates.
  Export to SVG or PNG, and visually inspect a rendered PNG (`eleganchart render
  --format png`) or browser screenshot before handoff. In a terminal reply, a
  small inline diagram is enough.
- **Images in a PR.** Host each image or video with `artifact-server` (or the
  repo's GitHub attachment flow where employer data stays on GitHub). Never
  leave a local path in the PR. Storybook or isolated-component screenshots are
  acceptable when the header/caption explicitly states **Storybook** (never
  disguised as the live app) and the capture is cropped tightly to the
  component without a large blank canvas. Open every screenshot visually before
  handoff; `naturalWidth > 0` alone does not verify visual quality.

## Report files

A report file is a written report, not the chat reply. Write it as one HTML
file:

- **Local file, not published.** Save it as
  `reports/YYMMDD-<topic>/index.html` in the project, with its images and GIFs
  in the same folder. Use relative paths, so the folder opens offline in a
  browser. Do not publish it with `artifact-server` unless the user asks.
- **Self-contained page.** Give it `<!doctype html>`, `<meta charset="utf-8">`
  and a viewport meta. Inline the CSS and SVG. Load nothing from the network.
- **Visual craft & restraint.** Load the `artifact-design` skill when building
  HTML reports: pick **Utilitarian** over ornate editorial styling unless the
  task calls for showcase design, support 3-state theme (`auto` / `light` /
  `dark`), use `gap` layout and hue-tinted neutrals, and render all content
  visible at rest.
- **Left sidebar TOC & diff highlights.** For multi-section reports, include a
  sticky left sidebar TOC (plus a mobile `<details>` TOC). Keep drafts at `v1`
  until published; on revisions (`v2`, `v3`, ...), add a top `#version-history`
  table and highlight **only** the latest version's differences in **both** the
  left sidebar (legend + tinted row + `NEW`/`UPD` pill) and changed headings
  (`NEW IN V2` / `UPDATED IN V2`), clearing stale pills from older versions.
- **One option per line in decision tables.** Format multi-option choices and
  sub-questions as stacked option cards or bullets, never dense inline
  `(a)/(b)/(A)/(B)` paragraphs.
- **Before and after section.** Put it near the top by default. Only when the
  user explicitly asks to learn or asks for another focus first *(intuition,
  workflow, methodology, or root-cause analysis)*, put that requested section
  first right after the summary/KPI strip and place Before and after right below
  it. Show each pair side by side on the same input, with a caption that says
  what changed.
- **Engineering playbook (optimization & investigation reports).** Include the
  discovery/testing workflow, core intuitions *(and why naive attempts failed)*,
  and dead ends/course corrections. Put it in a separate later section by
  default, or first when the user asks to learn it.
- **State chart.** When the work touches state (a lifecycle, a state machine,
  modes, retries, a UI flow), draw the state chart before and after. Mark the
  states and transitions that were added, removed or changed.
- **Show, don't only tell.** Use every visual that helps the reader see the
  result. Pick what fits the work: an architecture, flowchart, sequence, data
  flow or data model diagram; a dependency or call graph; a timeline or Gantt
  chart; a line, bar, scatter or pie chart; a heatmap; a table of results; a
  diff view; a terminal recording. Add at least one diagram besides the state
  chart.
- **Screenshots and GIFs.** For UI or GUI work, add screenshots of the before
  and after. For an interaction, record a video and convert it to a GIF
  (`ffmpeg`), so the page plays it inline.
- **Charts for numbers.** Show measurements (performance, size, counts, cost)
  as a chart, before and after on the same axes, with the raw numbers in a
  table under it.
- **Give a reason.** Skip a visual only when it does not apply (no state, no
  UI). Say which one you skipped and why in the report.
