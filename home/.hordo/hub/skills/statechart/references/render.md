# Render a chart

`scripts/statechart` compiles `chart.svg` + `chart.html` (TLA+) and `lemmas.svg` + `proof.svg` + `proof.html` (Lean 4) automatically via **`eleganchart`** across small and large verified graphs. Use **`diagram-design` (`/import-mermaid`)** whenever you want bespoke editorial beauty, custom client skins, callouts, or tailored presentation polish (best up to ~24 states/nodes), and **Pele** only as a legacy fallback when `eleganchart` is unavailable.

## 0. Eleganchart (built-in default, all graph sizes)

Pass presentation flags directly to `scripts/statechart` (or `eleganchart tla` / `eleganchart lean`), or re-export the generated `.mmd` to `svg`, `html`, `png`, `excalidraw`, `drafftink`, `drawio`, or `ascii` via `eleganchart render`:

```sh
scripts/statechart SPEC.tla --preset spec-bands --out /tmp/tla-bands
scripts/statechart FILE.lean THEOREM --preset circuit --tactics --out /tmp/lean-circuit
eleganchart render /tmp/tla-bands/chart.mmd --preset live --format svg --out /tmp/tla-bands/chart-live.svg
```

- Pick `--preset formal` (default editorial layout), `spec-bands` (`bands + sharp`, folds wide graphs into 2D `LR`/`TD` stage grids), `spec-columns` (`columns + sharp`), `circuit` (`blueprint` dark `bands + sharp`), `print` (`paper-mono`), `live` (hover/flow SVG motion), or `--layout flow --edge-style curved` for compact narrative models.
- Declarative TLA+ views also work directly with `eleganchart tla` via v2 `.view.json` rules (`when`/`whenAny`/`unless`) or zero-config phase inference when `--view` is omitted.
- To inspect tradeoffs visually or hand a variant chooser to the user, run `eleganchart compare chart.mmd --target report --out picker.html`.

## 1. Diagram Design (`/import-mermaid`) — bespoke editorial polish & custom branding

Use this path whenever bespoke aesthetics, branded palettes/typography, rich narrative callouts, or custom presentation layouts matter (best for charts up to ~24 states/nodes; keep strict soundness guardrails below). Locate the installed `diagram-design` skill directory (`~/.claude/skills/diagram-design`, `~/.gemini/config/skills/diagram-design`, or `~/.omp/agent/skills/diagram-design`). If it is not installed, install it with:

```sh
hordo install cathrynlavery/diagram-design --link .
```

If `eleganchart` is unavailable on a huge graph and custom polish isn't practical, skip to Section 2 (Pele).

### Procedure

1. **Extract the Mermaid IR** with `diagram-design`:
   ```sh
   python3 <diagram-design>/scripts/mermaid_extract.py <file>.mmd --json
   ```
2. **Recover formal marks (mandatory):** `mermaid_extract.py` discards `classDef` and `class` directives, so read the raw `class ...` lines from `<file>.mmd` and the verdict/paths from `report.md` in the same `--out` folder before drawing:
   - **TLA+ marks:** map `breaks` to error focal (`accent` / red stroke and tint), `mayBreak` to amber warning, `bugPath` to `link` (`#2e5aa8`) path highlight, and `repeats` to a dashed cycle highlight. Include a compact bottom verification strip from `report.md` (states/steps checked, rules that hold or break, synchronized events).
   - **Lean 4 marks:** preserve `sorry`, `error`, and `native` (red error), `open`, `axiom`, and `restsOn` (amber warning), `doubtPath` (thick error edge), and `closed` (verified green).
3. **Soundness guardrails:**
   - Use `--detail=faithful`, `--size=doc-wide` (`1280x720`) or `fit`, and `--audience=engineer`.
   - Never drop, hide, or merge any `breaks`, `mayBreak`, `bugPath`, `repeats`, `sorry`, `error`, `axiom`, or `native` node, and never render an unproven or broken state as clean.
   - Preserve transition guards when shortening arrow labels to `diagram-design`'s 14-character limit (for example `[unless Stopped]` -> `[!STOPPED]`), and list every shortened label in the fidelity ledger.
4. **Write, verify, and export:** save `<base>.html` beside `<base>.mmd`, run both `diagram-design` gates until they exit `0`, then export standalone SVG (and PNG when requested and Playwright is available):
   ```sh
   python3 <diagram-design>/scripts/self_check.py <base>.html
   python3 <diagram-design>/scripts/verify_geometry.py <base>.html
   python3 <diagram-design>/scripts/export_svg.py <base>.html
   # Optional when PNG is requested and `python3 -c "import playwright"` succeeds:
   python3 <diagram-design>/scripts/export_png.py <base>.html <base>.png
   ```

## 2. Pele fallback — when `eleganchart` is unavailable

Install the npm package `pele@1.9.0` once outside the repo. Use Pele to render each `.mmd` file you show, and write each SVG beside its `.mmd` file with the same base name. Give each SVG to the operator. See the [Pele API](https://pele.run/api). Pass `{ limit: 1_000_000, outputLimit: 8_000_000, maxEdges: 10_000 }` to `render`, because Pele's defaults are too small for a 500-state chart. When Pele throws a `PeleError`, show the operator the Mermaid text and the error.

### Colors

Pele ignores Mermaid `theme` and `themeVariables`. Set `--pele-*` CSS variables on `.pele`, as listed in the [Pele theming reference](https://pele.run/theming).

For TLA+ `stateDiagram-v2` charts, each state gets its group color class, such as `class sN teal`. Bad states get `breaks` or `mayBreak`, shortest bug paths get `bugPath`, and states repeated forever by a `PROPERTY` counterexample get `repeats`. Only `breaks` and `mayBreak` have `classDef` lines in the `.mmd` file.

For Lean 4 `flowchart TD` charts, `lemmas.mmd` and `proof.mmd` emit `classDef` and `class` lines for `target`, `goalRoot`, `subRoot`, `termRoot`, `closed`, `sorry`, `error`, `open`, `axiom`, `native`, `restsOn`, `doubtPath`, `folded`, `stub`, and `note`. Flowchart nodes render as `rect`, `polygon`, or `circle`, so the CSS rules below match all three.

Pele writes `classDef` colors as inline `style` attributes, which take precedence over normal CSS rules. The mark rules below use `!important` so dark mode overrides those inline colors, and come after group colors so marks show over them. Put this `<style>` block first inside the root `<svg>` element so the SVG is valid XML and follows the viewer's light or dark theme.

```css
.pele {
  --pele-bg: #ffffff;
  --pele-fg: #1c1c1c;
  --pele-muted: #656565;
  --pele-line: #808080;
  --pele-surface: #fcfcfc;
  --pele-surface-alt: #f1f1f1;
  --pele-border: #c9c9c9;
}
.pele .blue rect { fill: #c3e0ff; }
.pele .orange rect { fill: #f0d3bf; }
.pele .purple rect { fill: #e3d5ff; }
.pele .yellow rect { fill: #f0dcbf; }
.pele .teal rect { fill: #bfe3df; }
.pele .tan rect { fill: #e5d9ce; }
.pele .pink rect { fill: #ffcbe6; }
.pele .breaks rect {
  fill: #ffecee !important;
  stroke: #e72e3b !important;
  stroke-width: 2.5px !important;
}
.pele .breaks text {
  fill: #cd2834 !important;
}
.pele .mayBreak rect {
  fill: #fff3e6 !important;
  stroke: #e8730c !important;
  stroke-width: 2.5px !important;
}
.pele .mayBreak text {
  fill: #b85a06 !important;
}
.pele .bugPath rect {
  stroke: #1680f3 !important;
  stroke-width: 2.5px !important;
}
.pele .repeats rect {
  stroke: #9b35d6 !important;
  stroke-width: 2.5px !important;
  stroke-dasharray: 6 3;
}
.pele .target rect, .pele .target polygon, .pele .target circle {
  fill: #e8f2ff !important;
  stroke: #1680f3 !important;
  stroke-width: 2.5px !important;
}
.pele .target text { fill: #0d4ea6 !important; }
.pele .goalRoot rect, .pele .goalRoot polygon, .pele .goalRoot circle {
  fill: #e8f2ff !important;
  stroke: #1680f3 !important;
  stroke-width: 2px !important;
}
.pele .goalRoot text { fill: #0d4ea6 !important; }
.pele .subRoot rect, .pele .subRoot polygon, .pele .subRoot circle {
  fill: #eef2ff !important;
  stroke: #6366f1 !important;
  stroke-width: 2px !important;
}
.pele .subRoot text { fill: #3730a3 !important; }
.pele .termRoot rect, .pele .termRoot polygon, .pele .termRoot circle {
  fill: #f0fdfa !important;
  stroke: #0d9488 !important;
  stroke-width: 2px !important;
}
.pele .termRoot text { fill: #115e59 !important; }
.pele .closed rect, .pele .closed polygon, .pele .closed circle {
  fill: #e9f7ef !important;
  stroke: #229954 !important;
  stroke-width: 1.5px !important;
}
.pele .closed text { fill: #145a32 !important; }
.pele .folded rect, .pele .folded polygon, .pele .folded circle {
  fill: #f3ecff !important;
  stroke: #8b5cf6 !important;
  stroke-width: 1.5px !important;
}
.pele .folded text { fill: #5b21b6 !important; }
.pele .stub rect, .pele .stub polygon, .pele .stub circle {
  fill: #f4f4f5 !important;
  stroke: #71717a !important;
  stroke-width: 1.5px !important;
  stroke-dasharray: 5 3;
}
.pele .stub text { fill: #52525b !important; }
.pele .note rect, .pele .note polygon, .pele .note circle {
  fill: #fafafa !important;
  stroke: #d4d4d8 !important;
  stroke-width: 1px !important;
}
.pele .note text { fill: #52525b !important; }
.pele .doubtPath rect, .pele .doubtPath polygon, .pele .doubtPath circle {
  stroke: #e72e3b !important;
  stroke-width: 2.5px !important;
}
.pele .open rect, .pele .open polygon, .pele .open circle,
.pele .axiom rect, .pele .axiom polygon, .pele .axiom circle,
.pele .restsOn rect, .pele .restsOn polygon, .pele .restsOn circle {
  fill: #fff3e6 !important;
  stroke: #e8730c !important;
  stroke-width: 2.5px !important;
}
.pele .open text, .pele .axiom text, .pele .restsOn text {
  fill: #b85a06 !important;
}
.pele .sorry rect, .pele .sorry polygon, .pele .sorry circle,
.pele .error rect, .pele .error polygon, .pele .error circle,
.pele .native rect, .pele .native polygon, .pele .native circle {
  fill: #ffecee !important;
  stroke: #e72e3b !important;
  stroke-width: 2.5px !important;
}
.pele .sorry text, .pele .error text, .pele .native text {
  fill: #cd2834 !important;
}
@media (prefers-color-scheme: dark) {
  .pele {
    --pele-bg: #1f1f1f;
    --pele-fg: #f5f5f5;
    --pele-muted: #acacac;
    --pele-line: #939393;
    --pele-surface: #121212;
    --pele-surface-alt: #2c2c2c;
    --pele-border: #4e4e4e;
  }
  .pele .blue rect { fill: #1b3857; }
  .pele .orange rect { fill: #573117; }
  .pele .purple rect { fill: #3c2e57; }
  .pele .yellow rect { fill: #573d17; }
  .pele .teal rect { fill: #174641; }
  .pele .tan rect { fill: #3d3127; }
  .pele .pink rect { fill: #57233e; }
  .pele .breaks rect {
    fill: #2e2021 !important;
    stroke: #cf2b35 !important;
  }
  .pele .breaks text {
    fill: #ff6463 !important;
  }
  .pele .mayBreak rect {
    fill: #2e2619 !important;
    stroke: #d0700f !important;
  }
  .pele .mayBreak text {
    fill: #ffa257 !important;
  }
  .pele .bugPath rect {
    stroke: #116dd2 !important;
  }
  .pele .repeats rect {
    stroke: #9a3fcf !important;
  }
  .pele .target rect, .pele .target polygon, .pele .target circle {
    fill: #172d47 !important;
    stroke: #4c9aff !important;
  }
  .pele .target text { fill: #9cc9ff !important; }
  .pele .goalRoot rect, .pele .goalRoot polygon, .pele .goalRoot circle {
    fill: #172d47 !important;
    stroke: #4c9aff !important;
  }
  .pele .goalRoot text { fill: #9cc9ff !important; }
  .pele .subRoot rect, .pele .subRoot polygon, .pele .subRoot circle {
    fill: #1e1b4b !important;
    stroke: #818cf8 !important;
  }
  .pele .subRoot text { fill: #c7d2fe !important; }
  .pele .termRoot rect, .pele .termRoot polygon, .pele .termRoot circle {
    fill: #134e4a !important;
    stroke: #2dd4bf !important;
  }
  .pele .termRoot text { fill: #99f6e4 !important; }
  .pele .closed rect, .pele .closed polygon, .pele .closed circle {
    fill: #153323 !important;
    stroke: #34d399 !important;
  }
  .pele .closed text { fill: #86efac !important; }
  .pele .folded rect, .pele .folded polygon, .pele .folded circle {
    fill: #2c1f4a !important;
    stroke: #a78bfa !important;
  }
  .pele .folded text { fill: #ddd6fe !important; }
  .pele .stub rect, .pele .stub polygon, .pele .stub circle {
    fill: #27272a !important;
    stroke: #a1a1aa !important;
  }
  .pele .stub text { fill: #d4d4d8 !important; }
  .pele .note rect, .pele .note polygon, .pele .note circle {
    fill: #262626 !important;
    stroke: #52525b !important;
  }
  .pele .note text { fill: #d4d4d8 !important; }
  .pele .doubtPath rect, .pele .doubtPath polygon, .pele .doubtPath circle {
    stroke: #cf2b35 !important;
  }
  .pele .open rect, .pele .open polygon, .pele .open circle,
  .pele .axiom rect, .pele .axiom polygon, .pele .axiom circle,
  .pele .restsOn rect, .pele .restsOn polygon, .pele .restsOn circle {
    fill: #2e2619 !important;
    stroke: #d0700f !important;
  }
  .pele .open text, .pele .axiom text, .pele .restsOn text {
    fill: #ffa257 !important;
  }
  .pele .sorry rect, .pele .sorry polygon, .pele .sorry circle,
  .pele .error rect, .pele .error polygon, .pele .error circle,
  .pele .native rect, .pele .native polygon, .pele .native circle {
    fill: #2e2021 !important;
    stroke: #cf2b35 !important;
  }
  .pele .sorry text, .pele .error text, .pele .native text {
    fill: #ff6463 !important;
  }
}
```
