---
name: artifact-design
description: "Visual restraint, layout craft, and inline-SVG diagramming fundamentals for HTML reports, interactive explainers, dashboards, and shareable artifacts across harnesses. Use when designing or publishing standalone HTML pages (local reports/ or artifact-server), when choosing utilitarian vs. editorial treatment, or when styling inline SVG diagrams. Not for multi-screen frontend design systems (impeccable), conversion copy (attention-architecture), or diagram layout engines (eleganchart, diagram-design)."
---

# Artifact Design & Visual Restraint

Craft standalone HTML pages and embedded diagrams like a focused design studio: decide the visual treatment from the user's request first, keep layout mechanical and clean, and avoid over-designed boilerplate.

## 1. Read the Request First (Treatment Split)

Decide the treatment up front — craft is constant, ornament is optional:
- **Utilitarian** *(technical reports, plans, A/B review pages, memos, internal dashboards)*: clean typographic hierarchy, high contrast, considered spacing, tight scannability, zero decorative clutter.
- **Editorial** *(shareable tools, explainers, landing pages, showcases)*: bespoke typography pairing, intentional accent/neutral palette, and focused interactive polish.
- **Restraint floor:** *"a well-composed page is always acceptable; an over-designed visual identity sometimes isn't."*

## 2. Visual & Layout Fundamentals

- **Respect existing tokens first:** check the repo's `DESIGN.md`, `CLAUDE.md`, or CSS theme tokens before picking new colors or fonts.
- **Pair typefaces & define one job:** define the page's single subject and audience first; pair a readable body face with a distinct heading/UI face *(never fall back silently to unstyled defaults)*.
- **Hue-tinted neutrals (no dead mid-grey):** tint light/dark backgrounds and borders slightly toward the page's accent *(avoid sterile pure `#000`/`#808080`/`#fff` blocks and cliché warm-cream + terracotta AI templates)*.
- **Three-state theme support:** design both light and dark modes with `prefers-color-scheme` default (`auto`) plus explicit `data-theme="light"` and `data-theme="dark"` overrides.
- **Use `flex` / `grid` `gap` for spacing:** lay out sibling items with `gap` rather than per-element margins that collapse or double. Keep card borders/fills/shadows selective by role and match baseline/padding geometry across repeated siblings.
- **Complete at rest & offline-safe:** render all readable content visible immediately on load *(no scroll-reveal opacity traps)*; inline CSS/JS/SVG cleanly with zero required external network calls for local `reports/YYMMDD-<topic>/index.html` pages.
- **Real UI copy & clear `<title>`:** name the page like a product, not a caption; write labels from the reader's perspective.

## 3. Diagramming & Inline-SVG Mechanics

- **Depict the mechanism, not just its name:** trace requests, branches, buffers, or states instead of generic boxes labeled `"Cache"` or `"Engine"`.
- **Comparing options?** Draw the difference side-by-side *(before vs. after, or the exact edges each option adds/removes)*.
- **Label arrows with action verbs:** (`writes`, `invalidates`, `blocks on >10%`), not unlabeled lines. Match diagram complexity to stakes (`3`-box vs. full pipeline).
- **Use layout tools first:** generate multi-node diagrams with `eleganchart` or `diagram-design` instead of hand-writing raw `<svg>` box coordinates. When styling or authoring inline SVGs directly:
  - Set `viewBox="0 0 W H"` with `max-width: 100%; height: auto` *(no hardcoded pixel clipping)*.
  - Theme strokes, text, and `<marker>` arrowheads with `currentColor` / CSS variables so both light and dark themes stay legible.
  - Keep SVG text readable (`11–13px` at drawn scale), aligned to a clean grid, wrapped in `<figure>` + `<figcaption>`, and **100% self-contained** *(no `<script>`, `<style>`, or `<foreignObject>` inside `<svg>`, and local fragment `href="#id"` only)*.

## 4. Harness Delivery & Visual Gate

- **Local vs. published:** save project write-ups offline at `reports/YYMMDD-<topic>/index.html` (and use **datakit** at `https://data.3cxo.work` instead of `localStorage` when persistent shared state is needed).
- **Publishing via `artifact-server`** *(in `agy`: MCP `local-secrets_artifact-server`)*: give pages `<!doctype html>`, `<meta charset="utf-8">`, and `<meta name="viewport">`, keep `top: 0..56px, right: 0..220px` clear of the review toolbar, upload via `art-put`, and return `links.review` first *(never `links.version` on `account_required` artifacts)*.
- **Visual check before handoff:** inspect the rendered result once in a real browser (`bsk`, Chrome CDP, or headless screenshot read as an image) across wide light/dark and mobile widths (`390px`) to confirm zero clipped labels, overlap, or horizontal overflow.
