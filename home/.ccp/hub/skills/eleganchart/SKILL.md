---
name: eleganchart
description: "Generate, inspect, and choose presentation-ready diagrams from Mermaid, typed JSON IR, TLA+ specs, or Lean 4 proofs using eleganchart. Use when creating architecture diagrams, C4 container boundaries, statecharts, sequence diagrams, ER/UML class schemas, timelines, or layered stacks, or when choosing the best layout mode (flow, bands, columns), edge style (rounded, sharp, curved), and theme preset for docs, reports, slides, or print."
---

# Eleganchart Diagram & Presentation Selector

Use `eleganchart` (installed on `PATH` from `/Users/samhv/workspace/tools/eleganchart`) whenever generating or selecting diagrams. Always measure dimensions before committing to a layout for a report, doc, slide deck, or print export.

## Core Workflow for Agents

1. **Inspect & pick objectively first** using `--target`:
   ```bash
   eleganchart recommend <file|-> --target <auto|report|slides|doc|print|wide|dark> --json
   ```
   Read `recommended.cliFlags`, `recommended.width`, `recommended.height`, and the ranked `candidates` (`reason` + `tradeoff`).
2. **One-step smart render** using `--layout auto`:
   ```bash
   eleganchart render <file|-> --layout auto --target report --out diagram.svg
   ```
   `--layout auto` resolves `flow`, `bands`, or `columns` and matching edge style/preset for `--target`, while preserving explicit overrides (`--theme`, `--profile`, `--density`, `--edge-style`).
3. **Hand the user an interactive HTML variant picker** when multiple layouts are viable or aesthetic preference matters:
   ```bash
   eleganchart compare <file|-> --target report --out picker.html
   # or via render flag:
   eleganchart render <file|-> --compare --target auto --out picker.html
   ```
   The offline picker renders all variants (`Flow · Rounded`, `Stage Bands · Sharp`, `Stage Columns · Sharp`, `Flow · Curved`, `Circuit Dark`) in tabs plus an **All Variants Grid**, with **Download Active SVG** and **Copy CLI**.

## Decision Guide

### Placement Modes (`--layout`)

| Mode | Geometry | Pick when | Avoid when |
|------|----------|-----------|------------|
| `auto` | Analyzes width, ranks, and nested zones (`--target`) | Default when unsure | You already know exact viewport |
| `flow` | 2D Sugiyama LR/TD with nested `L1`/`L2`/`L3` C4 envelopes | Compact graphs (`<=1450px`), nested C4 containers, wide posters | Wide 10+ rank DAGs embedded in narrow docs/READMEs |
| `bands` | Stacked horizontal 2D stage bands (`LR`/`TD` grids, `uniformW`) + horizontal corridors | Wide pipelines needing `<=1400px` single-screen width (`-68.7%` C4 width to `928px`), aligned `0`-bend ports | Very tall portrait budget isn't available or nested L3 C4 wrappers are required |
| `columns` | Uniform-height vertical stage columns + sharp vertical corridors | Widescreen 16:9 decks and phase-by-phase side-by-side comparison | Narrow mobile/doc columns |

### Edge Elbow Styles (`--edge-style`)

| Style | Corner Geometry | Pick when |
|-------|-----------------|-----------|
| `rounded` | `10px` orthogonal quadratic arcs | General architecture charts and editorial defaults |
| `sharp` | Crisp `0px` 90-degree corners | Technical specs, `bands`, `columns`, and `circuit` diagrams |
| `curved` | Smooth `Q`/`C` splines on L/Z elbows | Small narrative statecharts (`<=12` nodes) |

### Presentation Targets (`--target`)

- `auto`: Keeps `flow` when narrow (`<=1450px`) or deeply nested (`>=2` C4 levels); switches flat wide graphs (`>1800px`) to `bands + sharp`.
- `doc`: Strictly favors narrow width (`<=1250px`), selecting `bands + sharp` on wide multi-stage systems.
- `report`: Balanced HTML/PDF reading (`<=1450px`); selects `report` (`editorial-warm`) for compact flows or `bands` for ultra-wide flows.
- `slides`: Dark themes + `16:9` aspect scoring (`slides` / dark `columns`).
- `print`: Forces `paper-mono` monochrome light palette (`--preset print`, `bands` when `flow > 1650px`).
- `wide`: Preserves horizontal `flow` poster (and nested C4 frames) regardless of width.
- `dark`: Selects `circuit` (`blueprint` dark `bands`) on wide graphs or `c4-dark`/`neon` on compact graphs.

### Presets & Subcommands

```bash
eleganchart presets --json                # List all 12 presets (with bestFor), 8 profiles, layoutGuides & edgeStyleGuides
eleganchart tla Spec.tla --config Spec.cfg --out chart-dir
eleganchart lean File.lean TheoremName --tactics --out proof-dir
```

- **Flow / C4 / Editorial presets**: `c4`, `c4-dark`, `compact`, `report`, `slides`, `print`, `formal`, `executive`, `neon`
- **Stage / Schematic presets**: `spec-bands` (`bands + sharp`), `spec-columns` (`columns + sharp`), `circuit` (`blueprint` dark + `bands + sharp`)

### Library & Binary Reuse

- **Browser-pure ESM entrypoint (`eleganchart/core` -> `src/core.ts`)**: Exposes all Mermaid/JSON parsers, renderers, `recommend`, `renderCompareHtml`, and `parseThemeProfileJson` with zero `node:*` imports for docs sites, editors, and web apps.
- **Node entrypoint (`src/index.ts`)**: Adds filesystem `.json` profile loading (`src/node/profile-loader.ts`) and formal pipelines.
- **Standalone CLI binary**: Run `bun run build:bin` in `/Users/samhv/workspace/tools/eleganchart` to compile `src/cli.ts` to `dist/eleganchart`.

Always verify rendered SVGs/HTML visually via headless Chrome PNG screenshots (`--headless=new --screenshot`) when building reports or tuning visual output.
