# Reports and PRs

**Scope:** work reports (the final reply on a task, a written report) and PR
descriptions. PR text also follows [writing-tone.md](writing-tone.md).

- **Why over what (1–3 bullets, max 5).** Lead with the core ask or change, its
  impact, and the risk stated as *"if we don't do it, what will happen, and
  when"*. Reviewers read the diff for the what. Name a file or function only
  when it guides the review.
- **Plain style.** Write about 60% of the way to ASD-STE100: short sentences,
  active voice, common words, one term per meaning. Never name the style in the
  output, in code, or in comments.
- **Before and after.** Show the old and the new behavior on the same input.
  For UI, use a screenshot, GIF or video. For CLI and API, use the output or the
  request and response. For data or performance, use numbers.
- **Diagrams.** Generate every diagram or chart for a report file or PR with
  `eleganchart` / `/statechart` (default deterministic layout) or the
  `diagram-design` skill — never hand-write raw `<svg>` layout coordinates.
  Export to SVG or PNG, and visually inspect a rendered PNG (`eleganchart render
  --format png`) or browser screenshot before handoff. In a terminal reply, a
  small inline diagram is enough.
- **Images in a PR.** Host each image or video with `artifact-server` and link
  it, or commit it to the PR branch. Never leave a local path in the PR.
- **PR length.** The PR description is under 100 words, not counting images,
  diagrams and code blocks.

## Report files

A report file is a written report, not the chat reply. Write it as one HTML
file:

- **Local file, not published.** Save it as
  `reports/YYMMDD-<topic>/index.html` in the project, with its images and GIFs
  in the same folder. Use relative paths, so the folder opens offline in a
  browser. Do not publish it with `artifact-server` unless the user asks.
- **Self-contained page.** Give it `<!doctype html>`, `<meta charset="utf-8">`
  and a viewport meta. Inline the CSS and SVG. Load nothing from the network.
- **Left sidebar TOC & diff highlights.** For multi-section reports, include a
  sticky left sidebar TOC (plus a mobile `<details>` TOC). Keep drafts at `v1`
  until published; on revisions (`v2`, `v3`, ...), add a top `#version-history`
  table and highlight **only** the latest version's differences in **both** the
  left sidebar (legend + tinted row + `NEW`/`UPD` pill) and changed headings
  (`NEW IN V2` / `UPDATED IN V2`), clearing stale pills from older versions.
- **One option per line in decision tables.** Format multi-option choices and
  sub-questions as stacked option cards or bullets, never dense inline
  `(a)/(b)/(A)/(B)` paragraphs.
- **Before and after section.** Put it near the top. Show each pair side by
  side on the same input, with a caption that says what changed.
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
