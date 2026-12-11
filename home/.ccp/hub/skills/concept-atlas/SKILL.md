---
name: concept-atlas
description: "Explore and learn any concept, term, problem, or mechanism across all disciplines (sciences, medicine, economics, finance, law, philosophy, history, design, strategy, engineering, arts, computing — never limited to IT). Maps taxonomy (hierarchy/tree), functional ontology (directed labeled graph), nearby problems/solutions, and distant cross-field structural twins (with analogy breaks and 2-field combination sparks for `idea-forge` and `idea-mine`). Produces verified, source-ranked 'where to learn' links (Wikipedia strictly last) and a multi-level interactive HTML + SVG/Canvas visual atlas (macro graph, in-place cluster subgraphs, taxonomy tree/mindmap, bridge matrix, node drawer, Download SVG) without `eleganchart`. Not for rewriting a project brief or code into one lens (`reframe`, `reframe-as`), explaining existing repo code (`teach`), filing cards into `$IDEA_HOME` (`idea-mine`), or running recombination kill-tests (`idea-forge`)."
---

# Concept Atlas

Build a cross-disciplinary map for learning a concept deeply: its exact terms, hierarchy, functional relationships, distant structural twins across unrelated fields, verified learning sources (Wikipedia strictly last), and a multi-level interactive visual atlas.

Match the user's chat language in explanations while keeping canonical technical terms exact in English and the source field's vocabulary.

## Modes

- **Full Atlas (default):** Deliver the 5-step written map plus a self-contained multi-level HTML + SVG/Canvas visual atlas at `atlas/YYMMDD-<slug>/index.html` in the active project (never directly in `~`; use `~/workspace/research/YYMMDD-<slug>/index.html` when invoked from `~`).
- **Brief:** When the user asks for a quick explanation or text-only map, deliver Steps 1–3 and 5 cleanly without generating an HTML file.
- **Drill-down:** Zoom into one node, problem cluster, or 2-field bridge from an existing atlas or topic, adding finer sub-terms, primary citations, and a focused subgraph or spark seeds.

## Step 1: Disambiguate and Extract the Structural Signature

If the prompt or term spans multiple distinct senses across fields, list the 2–3 plausible senses first, each with its canonical field term and one concrete sign that separates it from the others. Pick the intended sense (or map both if the user asked to compare fields) and state why.

State the **job-level structural signature** stripped of home-field jargon so distant fields can match it cleanly:
- **Role (verb phrase):** what job it performs (`allocates scarce capacity`, `detects drift before failure`, `stabilizes feedback`).
- **Input -> Output:** what enters and what leaves.
- **Objective & Constraint:** what it optimizes under what limit.

## Step 2: Map the Four Rings (Any Discipline, Never IT-Only)

1. **Ring 1 — Taxonomy & Core Terms (8–14 terms):**
   Rank by explanatory leverage. For each term give:
   - One-sentence plain definition.
   - Taxonomy slot (`parent -> term -> subtypes / siblings / opposite`).
   - What problem it names, causes, or solves.
2. **Ring 2 — Functional Ontology (directed labeled graph):**
   Connect terms with concrete verb-phrase edges (`solves`, `causes`, `prevents`, `composes with`, `trades off against`, `contrasts with`, `special case of`, `avoids`). Include 1–3 **isolated or loosely coupled peers** where knowing why they do *not* solve the same problem sharpens the boundary.
3. **Ring 3 — Cross-Field Structural Twins (3–5 distant disciplines):**
   Go beyond adjacent fields into genuinely distant domains (for example: physics, evolutionary biology, medicine, macroeconomics, contract law, military logistics, architecture, ecology, music theory, ethics, manufacturing). For each twin give:
   - **Term & Field**
   - **Shared structural signature** (why it is the same shape of problem)
   - **How that field uses or solves it**
   - **Where the analogy breaks** (the exact constraint or mechanism that fails to transfer)
   - **Spark question** (a concrete "what if we borrow X from Field B into Field A?" prompt)
4. **Ring 4 — Near-Miss Problems & Competing Solutions:**
   Pair look-alike concepts or solutions and state the single diagnostic test that tells them apart, plus 2–3 blind spots learners routinely miss.

## Step 3: Verified "Where to Learn" Ladder (Wikipedia Strictly Last)

Follow [references/source-ladder.md](references/source-ladder.md).

- Rank every term's and field's resources across **Tier 1 (Primary / Canonical)** -> **Tier 2 (Curated Learning: university courses, field encyclopedias, textbooks, visual explainers)** -> **Tier 3 (Last resort / bottom only: Wikipedia)**.
- Never place Wikipedia first or use it as the sole definition when Tier 1 or Tier 2 exists. Put any Wikipedia link at the very bottom labeled `Quick overview (Wikipedia)`.
- Provide a **3-Step Learning Path**: *10-minute intuition* -> *Deep mastery (course/textbook)* -> *Primary source*.
- Open and verify every URL live (via Parallax or web fetch) to confirm the target page exists and uses the concept accurately. Drop unverified links; never guess URLs offline.

## Step 4: Multi-Level Interactive Visual Atlas (HTML + SVG/Canvas)

Follow [references/atlas-views.md](references/atlas-views.md).

Generate one self-contained offline HTML file (`<!doctype html>`, zero external CDN or `eleganchart` dependency) supporting tabs **and** in-place drill-down across four levels:
1. **Macro Graph (SVG):** GoF-style labeled ontology graph showing core terms, cross-field clusters, directed verb-phrase edges, and isolated boundary peers.
2. **Cluster Subgraphs (in-place drill-down + sub-tabs):** Clicking a cluster or "Zoom In" opens a focused subgraph (5–10 nodes) for one problem cluster or one 2-field bridge, with breadcrumb navigation back to Macro.
3. **Taxonomy Tree / Mindmap (SVG):** Collapsible parent-child hierarchy with branch colors and problem tags.
4. **Cross-Field Bridges & Spark Matrix (HTML table/cards):** Filterable pairings across fields showing shared signature, analogy break, spark question, and one-click copyable `idea-forge` seed.

Wire a **Node Inspector Drawer** so clicking any node in any view reveals its definition, structural signature, taxonomy slot, contrasts, twins, spark questions, and ranked learning links, plus a **Download SVG** button exporting the active diagram cleanly. Keep the top-right corner clear of fixed controls so `artifact-server` overlays do not cover UI buttons. Verify the rendered HTML visually via headless browser screenshot or real browser inspection whenever available.

## Step 5: Idea-Work Handoff (`idea-forge` and `idea-mine`)

Close with:
- **2–4 `idea-forge` seeds:** role-level recombination hypotheses (`swap/combine [Brick from Field B] into [Role in Field A]`, structural signature, expected gain, where it could break).
- **2–3 `idea-mine` targets:** Tier 1 primary papers, books, or systems from Step 3 best suited for breaking into Idea Cards later.

Never write files into `$IDEA_HOME` automatically unless the user explicitly asks to mine or forge them.
