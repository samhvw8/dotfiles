# Eleganchart Supported Formats & Starter Examples

Inspect all supported inputs, diagram families, outputs, and starter examples straight from the installed binary:

```bash
eleganchart formats              # List inputs, 29 families, 8 outputs & 28 starter keys
eleganchart formats --json       # Structured catalog + all 28 copy-paste starter snippets
eleganchart formats <name>       # Print raw source to stdout (pipes directly into render)
```

---

## 1. Input Formats (`--from`), Output Formats (`--format`), Profiles & Presets

| Surface | Values | Notes |
|---|---|---|
| **Inputs (`--from`)** | `auto` *(default)*, `mermaid`, `json`, `dot`, `d2`, `puml`, `excalidraw` | Also `eleganchart tla` (`.tla` + `.cfg` + `.view.json\|.mjs`) and `eleganchart lean` |
| **Outputs (`--format`)** | `svg` *(default)*, `html`, `png`, `excalidraw`, `drafftink`, `drawio`, `text`, `ascii` | Node WASM CLI (`npx eleganchart`) supports all outputs except `png` |
| **Theme Profiles (11)** | `default`, `editorial-warm`, `blueprint`, `c4-classic`, `paper-mono`, `nord-frost`, `forest-sage`, `midnight-neon`, `terminal`, `graphite`, `editorial-cool` | Pass via `--profile <name>` or `--profile path/to/profile.json` |
| **Presets (19)** | `report`, `compact`, `executive`, `slides`, `c4`, `c4-dark`, `formal`, `circuit`, `spec-bands`, `neon`, `live`, `pattern`, `pattern-ink`, `editorial-light`, `editorial-dark`, `terminal`, `graphite`, `editorial-cool`, `editorial-focus` | `editorial-focus` pairs neutral ink with one red-coral focal accent |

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

---

## 3. Systems & Strategy Diagrams (`wardley`, `eventmodel`, `deployment`, `pert`, `blueprint`)

### Wardley Map (`wardleyMap`, `wardley`, or JSON `kind: "wardley"`)

Plots value-chain visibility (`0.0` invisible .. `1.0` visible) against evolution (`0.0` Genesis .. `1.0` Commodity), with `inertia` barriers and `evolve` arrows.

```text
wardleyMap
  title Cloud Platform Strategy
  anchor "End User" [0.95]
  component "Web Portal" [0.82, 0.60]
  component "Auth Engine" [0.65, 0.35] inertia
  component Compute [0.30, 0.72]
  evolve "Auth Engine" -> 0.68
  End User -> Web Portal
  Web Portal -> Auth Engine
  Auth Engine -.-> Compute : hosts
```

### Event Modeling (`eventModel`, `event-model`, or JSON `kind: "eventmodel"`)

Horizontal vertical-slice swimlanes across UI/Screen, Commands, Domain Events, Read Models, and Automation.

```text
eventModel
  title Order Checkout Event Model
  slice "Place Order" {
    ui cart[Cart Screen]
    cmd place[PlaceOrder]
    event placed[OrderPlaced]
    view summary[Order Summary]
    auto notify[Send Receipt]
    cart -> place : submit
    place -> placed : emit
    placed -> summary : project
    placed -> notify : trigger
  }
```

### Deployment Topology (`deployment LR|TD` or JSON `kind: "deployment"`)

Nested zones (`zone "..."`), execution hosts (`host "..."`), artifact replica badges (`[replicas:3]`), and exposed ports (`[port:443]`). Best in `--preset terminal` or `--preset graphite`.

```text
deployment LR
  title Multi-Region Checkout Deployment
  zone "AWS VPC" {
    host "Edge Cluster" {
      artifact gw "API Gateway" [replicas:3] [port:443]
      api[Core API x2 :8080]
    }
    host "Data Tier" {
      pg[(Postgres x2 :5432)]
    }
  }
  gw --> api : gRPC :8080
  api --> pg : TLS :5432
```

### PERT / Schedule Network (`pert LR|TD` or JSON `kind: "pert"`)

Computes earliest start/finish (`ES`/`EF`), total float/slack, and highlights the zero-float critical path (`CRIT`).

```text
pert LR
  title Launch Schedule
  task A "API Spec" 3d
  task B "Backend" 4d after A
  task C "Docs" 2d after A
  task D "Launch" 1d after B, C
```

### Service Blueprint (`serviceBlueprint` or JSON `kind: "blueprint"`)

Splits service delivery across Physical Evidence, Customer Actions, Frontstage, Backstage, and Support Processes with explicit **Line of Interaction**, **Line of Visibility**, and **Line of Internal Interaction** dividers plus `fail <id>` markers.

```text
serviceBlueprint
  title Clinic Visit Experience
  stage "Check-in" {
    evidence "Lobby Kiosk"
    customer c1 "Scan QR Code"
    frontstage f1 "Greet & Verify ID"
    backstage b1 "Pull Patient Record"
    support s1 "EHR Database"
    fail f1
  }
  stage "Consult" {
    evidence "Exam Room"
    customer c2 "Describe Symptoms"
    frontstage f2 "Run Exam"
    backstage b2 "Update Chart"
    support s2 "Lab Gateway"
  }
  c1 -> c2 : walk in
  f1 -> b1 : lookup
```

---

## 4. Process, Root-Cause & Governance Diagrams (`fishbone`, `traceability`, `matrix`, `kanban`, `loop`)

### Fishbone / Ishikawa (`ishikawa`, `fishbone`, or JSON `kind: "fishbone"`)

```text
ishikawa
  title Checkout Latency Investigation
  effect "High P99 Latency"
  category "Database" { "Lock contention", "Missing composite index" }
  category "Network": Cross-AZ hops, TLS handshake overhead
  category "Application"
    - N+1 ORM queries
    - GC pause spikes
  category "Infrastructure" { "CPU throttling on pods" }
```

### Traceability Matrix (`traceability` or JSON `kind: "traceability"`)

Multi-column dependency graph linking Requirements -> Design -> Implementation -> Tests.

```text
traceability
  title Auth & Rate-Limit Traceability
  column "Requirements" {
    REQ-1 "Rate Limit"
    REQ-2 "Audit Trail"
  }
  column "Design" {
    DES-1 "Token Bucket"
    DES-2 "Event Sink"
  }
  column "Tests" {
    TST-1 "Burst E2E"
  }
  REQ-1 -> DES-1
  REQ-2 -> DES-2
  DES-1 -> TST-1
```

### Security / RBAC Matrix (`securityMatrix`, `rbacMatrix`, or JSON `kind: "matrix"`)

```text
securityMatrix
  title Platform RBAC Matrix
  roles: Viewer, Operator, Security, Admin
  group "Edge"
  Component "API Gateway": R, RW, AUDIT, ADMIN
  Component "WAF Rules": R, -, RW, ADMIN
  group "Data"
  Component "Secrets Vault": DENY, R, AUDIT, RWX
```

### Kanban Board (`kanban` or JSON `kind: "kanban"`)

Columns with optional `[wip:N]` limits, horizontal swimlane dividers (`--- Divider ---`), `[tag:x]`, `[owner:y]`, and `[blocked]` badges.

```text
kanban
  title Q3 Platform Delivery
  column "Todo" [wip:3] {
    K-1 "Schema migration" [tag:db] [owner:sam]
    --- Release v1.0 ---
    K-2 "Multi-region failover" [tag:infra] [blocked]
  }
  column "Doing" [wip:1] {
    K-3 "Rate limiter" [tag:edge] [owner:lin]
  }
  column "Done" {
    K-4 "Canary rollback" [tag:ops]
  }
```

### Loop / Flywheel (`flywheel`, `loopDiagram`, or JSON `kind: "loop"`)

```text
flywheel
  title Product Growth Flywheel
  hub "Compounding Value" | "Self-reinforcing"
  1 "Acquire" ->|converts| "Activate"
  "Activate" ->|delivers| "Retain"
  "Retain" ->|refers| "Acquire"
```

---

## 5. Analytical Data Charts (`waterfall`, `radar`, `heatmap`, `unitgrid`, `treemap`, `funnel`)

```bash
eleganchart formats waterfall | eleganchart render - --preset slides --out bridge.svg
eleganchart formats radar     | eleganchart render - --preset editorial-cool --out benchmark.svg
eleganchart formats heatmap   | eleganchart render - --out errors.svg
eleganchart formats unitgrid  | eleganchart render - --preset editorial-focus --out progress.svg
eleganchart formats treemap   | eleganchart render - --preset c4 --out storage.svg
eleganchart formats funnel    | eleganchart render - --preset executive --out funnel.svg
```

- **Waterfall (`waterfall`, JSON `kind: "waterfall"`):** `unit: "$M"`, `start`, `add` / `+`, `sub` / `-`, `total`.
- **Radar / Spider (`radarChart`, JSON `kind: "radar"`):** `axis [...]`, `max: 10`, `series "Name" [...]`.
- **Heatmap (`heatmap`, JSON `kind: "heatmap"`):** `x: [...]`, `min`/`max`, `row "Label" [...]`.
- **10x10 Unit Grid (`unitGrid`, `waffle`, JSON `kind: "unitgrid"`):** `total: 100`, `item "Label" <count>`.
- **Treemap (`treemap`, JSON `kind: "treemap"`):** `unit: "TB"`, `group "Name" { "Leaf" N, ... }`, or top-level `"Leaf" N`.
- **Funnel / Pyramid (`funnel`, `pyramid`, JSON `kind: "funnel"|"pyramid"`):** `"Stage Label" <value>`.
