# Eleganchart Supported Formats & Starter Examples

Inspect all supported inputs, diagram families, outputs, and starter examples straight from the installed binary:

```bash
eleganchart formats              # List inputs, 15 families, 8 outputs & starter keys
eleganchart formats --json       # Structured catalog + all copy-paste starter snippets
eleganchart formats <name>       # Print raw source to stdout (pipes directly into render)
```

---

## 1. Input Formats (`--from`) & Output Formats (`--format`)

| Surface | Values | Notes |
|---|---|---|
| **Inputs (`--from`)** | `auto` *(default)*, `mermaid`, `json`, `dot`, `d2`, `puml`, `excalidraw` | Also `eleganchart tla` (`.tla` + `.cfg` + `.view.json\|.mjs`) and `eleganchart lean` |
| **Outputs (`--format`)** | `svg` *(default)*, `html`, `png`, `excalidraw`, `drafftink`, `drawio`, `text`, `ascii` | Node WASM CLI (`npx eleganchart`) supports all outputs except `png` |

---

## 2. Newly Added Diagram Families & Importers

### Pattern & Concept Atlas (`patternmap`)

Stratified concept clusters, typed arrows (`->|label|`, `<->|twin|`, `-.->|peer|`), and group dividers (`--- Section ---`). Best with `--preset pattern --layout atlas` (boxed) or `--preset pattern-ink --layout organic` (unboxed paper).

```mermaid
%% title: Concept Atlas — Resilience Patterns
patternmap LR
--- Foundations ---
Circuit Breaker ->|isolates| Downstream Fault
Bulkhead ->|bounds| Thread Exhaustion

--- Composition ---
Circuit Breaker <->|pairs with| Fallback Cache
Idempotency Key ->|guards| Retry Backoff
Retry Backoff -.->|can amplify without| Circuit Breaker
```

```bash
eleganchart formats patternmap | eleganchart render - --preset pattern --layout atlas --out atlas.svg
```

---

### Architecture Delta (`deltaDiagram`, `%% diff:`, or JSON `kind: "delta"`)

Three ways to render Before/After diffs with `+ ADDED`, `- REMOVED`, and `~ CHANGED` badges:

**Option A — Native `deltaDiagram` DSL:**

```text
deltaDiagram LR
  title Checkout v2 Architecture Delta
  subgraph Edge
    gw[API Gateway]
  end
  subgraph Core
    added ledger[Double-Entry Ledger]
    removed legacy_pay[Monolith Billing]
    changed auth[Auth Service]
  end
  gw --> ledger : gRPC
  gw -.-> legacy_pay : deprecated
  ledger --> auth : verify token
```

**Option B — Standard `flowchart` + `%% diff:` directive:**

```mermaid
flowchart TD
  %% title: Auth Token Migration
  %% diff: cache=added, session_db=removed, token_svc=changed
  gw[Gateway] --> token_svc[Token Service]
  token_svc --> cache[(Redis Cache)]
  token_svc -.-> session_db[(Legacy Session DB)]
```

**Option C — Structural JSON diff (`--from json`):**

```json
{
  "kind": "delta",
  "title": "Payments Migration Delta",
  "direction": "LR",
  "before": {
    "nodes": [
      { "id": "gw", "label": "API Gateway", "zone": "Edge" },
      { "id": "legacy", "label": "Batch CSV", "zone": "External" }
    ],
    "edges": [{ "from": "gw", "to": "legacy", "label": "nightly" }]
  },
  "after": {
    "nodes": [
      { "id": "gw", "label": "API Gateway", "zone": "Edge", "sublabel": "gRPC" },
      { "id": "outbox", "label": "Settlement Outbox", "zone": "Core", "shape": "queue" }
    ],
    "edges": [{ "from": "gw", "to": "outbox", "label": "event" }]
  }
}
```

```bash
eleganchart formats delta | eleganchart render - --out delta.svg
eleganchart formats delta-json | eleganchart render - --from json --out delta-json.svg
```

---

### Cross-Functional Swimlanes (`swimlane LR|TD`)

Group steps by actor/team using `lane "Label" #color { ... }` with flowchart shapes and cross-lane arrows:

```text
swimlane LR
  title Order Checkout & Fulfillment
  lane "Customer" #blue {
    submit((Submit Cart))
    receipt[View Confirmation]
  }
  lane "Checkout API" #teal {
    reserve[Reserve Stock]
    capture[Capture Payment]
  }
  lane "Fulfillment" #purple {
    ship((Dispatched))
  }
  submit --> reserve : POST /orders
  reserve --> capture : stock locked
  capture --> ship : dispatch label
  ship --> receipt : webhook
```

```bash
eleganchart formats swimlane | eleganchart render - --out swimlane.svg
```

---

### Wire Packet Layout (`packet-beta`)

Render fixed-width bit fields (`bits: 32` default) with inclusive `start-end:` ranges or `+N` / `N:` bit-count widths:

```text
packet-beta
  title TCP Header (RFC 9293)
  bits: 32
  0-15: "Source Port"
  +16: "Destination Port"
  32-63: "Sequence Number"
  64-95: "Acknowledgment Number"
  04: "Offset"
  04: "Rsrvd"
  1: "CWR"
  1: "ECE"
  1: "URG"
  1: "ACK"
  1: "PSH"
  1: "RST"
  1: "SYN"
  1: "FIN"
  16: "Window Size"
```

```bash
eleganchart formats packet | eleganchart render - --out packet.svg
```

---

### XY Bar/Line & Pie Charts (`xychart-beta`, `pie`)

```text
xychart-beta
  title "Quarterly ARR vs Plan ($M)"
  x-axis "Quarter" [Q1, Q2, Q3, Q4]
  y-axis "ARR ($M)" 0 --> 120
  bar "Actual" [48, 64, 83, 108]
  line "Plan" [45, 60, 78, 100]
```

```text
pie showData
  title Gateway Traffic Breakdown
  "Public REST API" : 44.2
  "Web Dashboard" : 26.8
  "Mobile Apps" : 17.5
  "Webhooks" : 11.5
```

```bash
eleganchart formats xychart | eleganchart render - --out xychart.svg
eleganchart formats pie | eleganchart render - --out pie.svg
```

---

### Mindmap with Graph Cross-Links (`mindmap`)

Combines indented mindmap trees with Mermaid graph cross-links (`-->`, `<-->`, `-.->`):

```mermaid
mindmap
  root((Core Platform))
    edge{{Edge Perimeter}}
      waf(WAF Guard) --> gw
      gw[API Gateway] <--> auth
    sec))Trust & Auth((
      auth[OIDC Token Auth]
      audit[(Audit Log)]
    data[Data Plane]
      pg[(Primary OLTP)] -.->|CDC| ch[(ClickHouse)]
```

---

### Foreign Importers (`d2`, `dot`, `puml`, `excalidraw`)

```bash
# D2 architecture
eleganchart formats d2 | eleganchart render - --from d2 --preset c4 --out arch-d2.svg

# Graphviz DOT
eleganchart formats dot | eleganchart render - --from dot --out mesh-dot.svg

# PlantUML sequence or class
eleganchart formats puml | eleganchart render - --from puml --out seq-puml.svg

# Excalidraw v2 round-trip + Drafft.ink / Draw.io / ASCII / PNG export
eleganchart render checkout.excalidraw --from excalidraw --format svg --out checkout.svg
eleganchart render examples/checkout.mmd --format drafftink --out checkout.drafftink
eleganchart render examples/checkout.mmd --format drawio --out checkout.drawio
eleganchart render examples/checkout.mmd --format ascii --out checkout.txt
eleganchart render examples/checkout.mmd --format png --out checkout.png
```
