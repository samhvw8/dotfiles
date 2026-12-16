---
name: eleganchart
description: "Generate, inspect, and choose presentation-ready diagrams from Mermaid, typed JSON IR, D2, Graphviz DOT, PlantUML, Excalidraw, TLA+ specs, or Lean 4 proofs using eleganchart. Use when creating architecture diagrams, C4 container boundaries, statecharts, concept atlases, mindmaps, sequence diagrams, ER/UML class schemas, timelines, layered stacks, Gantt schedules, Sankey flows, Quadrant matrices, Git graphs, architecture deltas, swimlanes, wire packets, XY/pie charts, Wardley maps, Event Models, Deployment topologies, PERT schedules, Service Blueprints, Fishbone root-cause trees, Traceability or Security/RBAC matrices, Kanban WIP boards, Loop/Flywheels, Waterfalls, Radars, Heatmaps/Unit Grids, Treemaps, or Funnels/Pyramids across SVG, HTML, PNG, Excalidraw, Drafft.ink, Draw.io, or ASCII."
---

# Eleganchart Diagram & Presentation Selector

Use the native Rust `eleganchart` CLI (installed on `PATH` from `/Users/samhv/workspace/tools/eleganchart`) whenever generating or selecting diagrams. Always measure dimensions before committing to a layout for a report, doc, slide deck, or print export.

## Core Workflow for Agents

1. **Inspect & pick objectively first** using `--target`:
   ```bash
   eleganchart recommend <file|-> --target <auto|report|slides|doc|print|wide|dark> --json
   ```
   Read `recommended.cliFlags`, `recommended.metrics.width`, `recommended.metrics.height`, and the ranked `candidates` (`reason` + `tradeoff`).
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
   The offline picker renders all variants in tabs plus an **All Variants Grid**, with **Download Active SVG** and **Copy CLI**.

## Decision Guide

### Placement Modes (`--layout`)

| Mode | Geometry | Pick when | Avoid when |
|------|----------|-----------|------------|
| `auto` | Analyzes width, ranks, and nested zones (`--target`) | Default when unsure | You already know exact viewport |
| `flow` | 2D Sugiyama LR/TD with nested `L1`/`L2`/`L3` C4 envelopes | Compact graphs (`<=1450px`), nested C4 containers, wide posters | Wide 10+ rank DAGs embedded in narrow docs/READMEs |
| `bands` | Stacked horizontal 2D stage bands (`LR`/`TD` grids, `uniformW`) + horizontal corridors | Wide pipelines needing `<=1400px` single-screen width, aligned `0`-bend ports | Very tall portrait budget isn't available or nested L3 C4 wrappers are required |
| `columns` | Uniform-height vertical stage columns + sharp vertical corridors | Widescreen 16:9 decks and phase-by-phase side-by-side comparison | Narrow mobile/doc columns |
| `atlas` | 2D semantic cluster-island layout (`patternmap`, `mindmap`) | Concept maps, pattern languages, and domain trees | Strict left-to-right stage flowcharts |
| `organic` | Calligraphic unboxed paper layout (`pattern-ink`) | Minimal editorial plates and print-ready pattern maps | Boxed multi-layer infrastructure diagrams |

### Edge Elbow Styles (`--edge-style`) & Motion (`--motion`)

| Flag | Values | Notes |
|------|--------|-------|
| `--edge-style` | `rounded` *(default, 10px arcs)*, `sharp` *(90° corners)*, `curved` *(splines)* | Use `sharp` for `bands`/`columns`/`circuit`, `curved` for narrative FSMs/atlases |
| `--motion` | `off` *(default)*, `hover` *(CSS path trace)*, `flow` *(hover + dash animation)* | **SVG output only** (`--preset live` enables `flow`) |
| `--format` | `svg` *(default)*, `html` *(self-contained inspector)*, `png` *(resvg)*, `excalidraw`, `drafftink`, `drawio`, `text` / `ascii` | CLI supports all `8` formats across all `29` families; Node WASM CLI omits `png` |
| `--from` | `auto` *(default)*, `mermaid`, `json`, `dot`, `d2`, `puml`, `excalidraw` | Override auto-detection when piping `-` or non-standard file extensions |

### Presentation Targets (`--target`)

- `auto`: Keeps `flow` when narrow (`<=1450px`) or deeply nested (`>=2` C4 levels); switches flat wide graphs (`>1800px`) to `bands + sharp`.
- `doc`: Strictly favors narrow width (`<=1250px`), selecting `bands + sharp` on wide multi-stage systems.
- `report`: Balanced HTML/PDF reading (`<=1450px`); selects `report` (`editorial-warm`) for compact flows or `bands` for ultra-wide flows.
- `slides`: Dark themes + `16:9` aspect scoring (`slides` / dark `columns`).
- `print`: Forces `paper-mono` monochrome light palette (`--preset print`, `bands` when `flow > 1650px`).
- `wide`: Preserves horizontal `flow` poster regardless of width.
- `dark`: Selects `circuit` (`blueprint` dark `bands`) on wide graphs or `c4-dark`/`neon` on compact graphs.

### Presets, Formats & Examples (`19` Presets, `29` Families, `8` Outputs)

```bash
eleganchart presets --json                # Lists all 19 presets, 11 profiles, layouts & targets
eleganchart formats                       # Lists all 7 inputs, 29 families, 8 outputs & 28 example keys
eleganchart formats wardley               # Prints copy-pasteable starter source to stdout
eleganchart formats deployment | eleganchart render - --preset terminal --out deploy.svg
eleganchart tla Spec.tla --config Spec.cfg --view view.json --out chart-dir
eleganchart lean File.lean TheoremName --tactics --out proof-dir
```

- **Presets (`19`)**: `c4`, `c4-dark`, `compact`, `report`, `slides`, `print`, `formal`, `executive`, `neon`, `spec-bands`, `spec-columns`, `circuit`, `live` *(SVG motion)*, `pattern`, `pattern-ink`, `terminal`, `graphite`, `editorial-cool`, `editorial-focus` *(single coral focal accent)*.
- **Profiles (`11`)**: `default`, `editorial-warm`, `blueprint`, `c4-classic`, `paper-mono`, `nord-frost`, `forest-sage`, `midnight-neon`, `terminal`, `graphite`, `editorial-cool`.
- **Mermaid / DSL headers**: `stateDiagram-v2`, `flowchart LR|TD` (`<-->`, `&`), `patternmap [TD|LR]`, `mindmap` (with cross-links), `sequenceDiagram`, `erDiagram`, `classDiagram`, `timeline`, `gantt`, `sankey-beta` (`sankey`), `quadrantChart`, `gitGraph`, `deltaDiagram` (or `%% diff:`), `swimlane [LR|TD]`, `packet-beta`, `xychart-beta`, `pie`, `wardleyMap`, `eventModel`, `deployment`, `pert`, `serviceBlueprint`, `ishikawa`/`fishbone`, `traceability`, `securityMatrix`, `kanban`, `flywheel`, `waterfall`, `radarChart`, `heatmap`, `unitGrid`, `treemap`, `funnel`/`pyramid`.
- **Additional input formats (`--from`)**: `json` (`kind`: `section`, `page`, `sequence`, `er`, `class`, `timeline`, `layers`, `gantt`, `sankey`, `quadrant`, `gitgraph`, `delta`, `swimlane`, `packet`, `xychart`, `pie`, `wardley`, `eventmodel`, `deployment`, `pert`, `blueprint`, `fishbone`, `traceability`, `matrix`, `kanban`, `loop`, `waterfall`, `radar`, `heatmap`, `unitgrid`, `treemap`, `funnel`, `pyramid`), `d2` (`.d2`), `dot` (`.dot`/`.gv`), `puml` (`.puml`), `excalidraw` (`.excalidraw`).
- Read [`references/formats-and-examples.md`](references/formats-and-examples.md) for complete starter syntax examples and commands for every newly added format.

### Library Reuse (JS/WASM, Python & Web Workbench)

- **JS / ESM (`"eleganchart"`)**: `import { init, render, renderSvg, renderHtml, renderResilient, recommend, compareHtml, listPresets, createIncrementalRenderer } from "eleganchart"`.
- **Low-level WASM (`"eleganchart/wasm"` / `./pkg/eleganchart_wasm.js`)**: `render_diagram`, `render_auto_svg`, `render_resilient_json`, `IncrementalRenderer`, `render_mermaid_*` / `render_json_*` (`svg`, `html`, `excalidraw`, `drafftink`), `recommend_mermaid_json`, `recommend_json_json`, `render_compare_mermaid_html`, `render_compare_json_html`, and `list_presets_json`.
- **Python (`eleganchart`)**: `from eleganchart import render, render_svg, render_html, render_resilient, recommend, compare_html, list_presets`.
- **Live Web Workbench**: `https://samhvw8.github.io/eleganchart/` (43 specimen plates, drag-and-drop SVG node editing with live edge origin/chevron/label tracking, 2× PNG export, offline HTML export).
- Rebuild native + WASM after engine edits: `cargo build --release --workspace && mise run build:wasm`.

Use native PNG rendering (`eleganchart render <file> --format png --out preview.png`, powered by `resvg`) for fast visual checks, and headless Chrome (`--headless=new --screenshot`) when verifying interactive HTML output or web fonts.

### Mermaid Authoring Gotchas

- Write plain single-line node labels using ASCII `&`, `>`, or `—`; `eleganchart` renders `\n`, `<br/>`, `&amp;`, and `&gt;` as literal characters and wraps automatically on spaces.
- Use directed edges (`-->`, `-.->`) rather than undirected labeled links (`---|"label"|`), which fail parsing in `flowchart`.
- Keep `stateDiagram-v2` transition labels concise (under ~28 chars) so edge pills do not truncate with `...`, and inspect `--format png` with `read_file` after edits.
