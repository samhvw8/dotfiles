# Multi-Level Visual Atlas Architecture (HTML + SVG/Canvas)

Build specification for the self-contained visual atlas output. Zero external CDN imports, zero network calls, zero dependency on `eleganchart`.

## 1. Self-Contained HTML Contract

- Start with `<!doctype html>`, `<meta charset="utf-8">`, and `<meta name="viewport" content="width=device-width, initial-scale=1">`.
- Inline all CSS, SVG/Canvas rendering code, and embedded JSON data (`const ATLAS_DATA = {...};`) inside one `index.html` file so it opens offline via `file://` or `artifact-server`.
- Keep the **top-right corner** (`top: 0..56px, right: 0..220px`) clear of interactive buttons or sticky controls, because `artifact-server` places its review toolbar there. Put primary view tabs, search, filters, and `Download SVG` on the top-left / header bar.
- Support light editorial default (`#FAF8F4` warm paper background, `#1F2421` ink, crisp hairline borders, restrained domain accent palette) with optional dark toggle.

## 2. Four Required Views (Tabs + In-Place Drill-Down)

| View | Purpose | Interaction |
|---|---|---|
| **1. Macro Graph** | GoF-style labeled ontology graph showing 12–22 key nodes grouped by field/ring, directed verb-phrase edges, and 1–3 isolated boundary peers | Pan/zoom, hover highlights incident edges, click node opens Drawer, double-click cluster pill or click **Zoom Cluster** drills in-place into View 2 |
| **2. Cluster Subgraphs** | Focused 5–10 node subgraphs per problem cluster or 2-field bridge, showing finer mechanisms, sub-types, and exact breaks | Breadcrumb bar (`Macro > Cluster / Bridge`) for in-place navigation plus sub-tab pills across clusters |
| **3. Taxonomy Tree / Mindmap** | Strict parent-child hierarchy (`root -> branches -> subtypes/opposites`) with field badges and problem tags | Expand/collapse branches, click node opens Drawer |
| **4. Bridges & Sparks Matrix** | Filterable cross-field table/cards comparing Home Field vs Twin Field: shared signature, mechanism, where analogy breaks, and spark question | Filter by field or relation; **Copy Forge Seed** button copies the `idea-forge` template to clipboard |

## 3. Node Inspector Drawer

Clicking any node in Macro Graph, Cluster Subgraph, Taxonomy Tree, or Matrix opens a side/bottom drawer showing:
- Canonical term + field badge + ring tag
- One-sentence plain definition + structural signature (`role`, `input`, `output`, `objective`, `constraint`)
- Incoming and outgoing ontology edges (`<Target> —[verb phrase]→ <Other>`)
- Contrasts & diagnostic test ("How not to confuse with X")
- Cross-field twins + spark question
- Verified learning links strictly sorted `Tier 1` -> `Tier 2` -> `Tier 3 (Wikipedia last)`

## 4. Anti-Spaghetti SVG / Canvas Layout Rules

### SVG First, Canvas Optional
- **Use inline `<svg>` by default** for Macro Graph, Cluster Subgraphs, and Taxonomy Tree: text stays razor-sharp at any zoom, nodes/edges bind clean DOM click/hover listeners, and **Download SVG** works directly by serializing the active `<svg>` element with embedded `<style>`.
- **Use `<canvas>` only** when the user explicitly requests a massive >50-node exploration view, and still keep **Download SVG** working for the selected Cluster Subgraph and Taxonomy Tree.

### Geometry & Readability Caps
- **Node caps:** 12–22 nodes in Macro Graph; 5–10 nodes per Cluster Subgraph; collapse deeper sub-branches by default in dense Taxonomy Trees.
- **Deterministic zoned/layered placement (no chaotic force hairballs):** assign explicit `(x, y)` coordinates or deterministic column/zone lanes (e.g., Core Problem Center, Upstream Causes, Competing Solutions, Distant Field Twins, Boundary Peers) with generous spacing (`>= 180px` horizontal, `>= 105px` vertical between box centers) so boxes never overlap.
- **Curved edges with label pills:** route directed edges with smooth quadratic/cubic Bezier arcs (`<path>` + `<marker>` arrowheads, bidirectional arrows where mutual like `Decorator <-> Strategy`), and render every edge label inside an opaque/soft-tinted pill `<rect>` matching the canvas background so crossing lines never cut through text.
- **Keep labels tight:** node titles 1–3 words (+ tiny field subtitle pill); edge labels 2–4 words (`saving state of iteration`, `trades off against`, `avoids hysteresis`). Put full prose in the Drawer, never inside graph boxes.
- **Box sizing & edge corridors:** size node boxes wide enough for full titles (`>= 196px`), widen zone boxes past uppercase headers, and route edges through open corridors so no edge passes behind an unrelated node box.
- **Download SVG:** serialize the active `<svg>` (`XMLSerializer`), inject explicit font-family and inline CSS rules into `<defs><style>...</style></defs>`, and trigger `<a download="<slug>-<view>.svg">`.

## 5. Visual Verification Gate

Before presenting a generated `index.html` to the user, verify it in a real browser (`bsk`, Playwright, or headless Chrome screenshot) to confirm:
- Zero console errors and zero network errors.
- No clipped labels, overlapping node boxes, or unreadable edge pills across Macro, Subgraph, and Tree views.
- Clicking a node opens the Drawer with ordered links (`Wikipedia` strictly last) and clicking **Download SVG** produces a valid non-empty `.svg` file.
