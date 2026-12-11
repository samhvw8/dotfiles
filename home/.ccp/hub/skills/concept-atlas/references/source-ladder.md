# Source-Ranked Learning Ladder & Idea Handoff

Rules for finding, ranking, and verifying "where to learn" links across every discipline, and packaging findings for `idea-forge` and `idea-mine`.

## 1. Three-Tier Source Hierarchy (Wikipedia Strictly Last)

Always order links from Tier 1 down to Tier 3. Never open a learning section with Wikipedia or cite it as primary authority when Tier 1 or Tier 2 sources exist.

| Field Group | Tier 1 — Primary / Canonical | Tier 2 — Curated Learning & Field Encyclopedias | Tier 3 — Last Resort (Bottom Only) |
|---|---|---|---|
| **Natural & Formal Sciences** *(physics, math, chemistry, earth)* | Original landmark papers (arXiv, journals), canonical monographs, NIST/IUPAC/SI standards | MIT OCW, Feynman Lectures, LibreTexts, nLab, Wolfram MathWorld, 3Blue1Brown / Quanta deep-dives | `Quick overview (Wikipedia)` |
| **Biology & Medicine** | Primary clinical/experimental studies (PubMed/PMC, NEJM, Nature), Cochrane reviews, clinical guidelines | StatPearls (NCBI Bookshelf), Osmosis/Khan/MIT Biology, standard texts (Alberts, Guyton, Harrison) | `Quick overview (Wikipedia)` |
| **Philosophy, Logic & Cognitive Science** | Primary treatises and foundational papers | Stanford Encyclopedia of Philosophy (SEP), Internet Encyclopedia of Philosophy (IEP), PhilPapers | `Quick overview (Wikipedia)` |
| **Economics, Finance & Business** | Seminal papers (NBER, JEL, AER), central bank / BIS / IMF working papers, regulatory texts | Marginal Revolution University, CORE Econ, CFA/corporate finance primers, Britannica Money | `Quick overview (Wikipedia)` |
| **Law, Policy & Strategy** | Statutes, treaties, court opinions, military/operations doctrine manuals | Cornell LII, Yale/Harvard lecture series, Britannica, think-tank primary analyses | `Quick overview (Wikipedia)` |
| **Design, Architecture & Humanities** | Original manifestos, pattern books, primary archival catalogs, studio monographs | Museum/university archives (Met, V&A, Bauhaus), Britannica, curated course syllabi | `Quick overview (Wikipedia)` |
| **Engineering & Computing** | Original papers, RFCs, language/protocol specs, system design postmortems, official docs | Official guides, university systems courses, MDN, high-signal architecture engineering blogs | `Quick overview (Wikipedia)` |

### Wikipedia Policy

- **Allowed:** Only as the final line under a concept or node, clearly labeled `Quick overview (Wikipedia)`, when a reader might want a fast general index or multilingual cross-reference.
- **Forbidden:** Placing Wikipedia first, using Wikipedia to define expert terms when a Tier 1/Tier 2 source exists, or padding a node with multiple Wikipedia links.

## 2. Three-Step Learning Path Template

Include this sequence for the central topic (and optionally per major cluster):

1. **10-minute intuition:** One clear visual explainer, lecture clip, or accessible Tier 2 essay that builds the mental model without heavy notation.
2. **Deep mastery:** One structured Tier 2 textbook chapter, university lecture series, or field-encyclopedia entry (SEP, StatPearls, MIT OCW, CORE Econ, Cornell LII).
3. **Primary source:** The foundational Tier 1 paper, book, standard, or real-world case where the idea originated or proved itself.

## 3. Live Link Verification Protocol

- Open every candidate URL before including it (using Parallax `fetch_page` / `web_search` or web fetch).
- Confirm three things: (1) HTTP 200 / readable content (not paywall-dead or 404), (2) it actually defines or applies the concept in the claimed sense, and (3) the link targets the exact section/article, not a generic homepage.
- If a source cannot be verified live (paywalled without public abstract/landing page, 404, or offline), omit the URL and name the citation cleanly in plain text (`Author (Year), Title — unlinked/offline`). Never invent or guess a URL.

## 4. Handoff Format for `idea-forge` & `idea-mine`

Format Step 5 seeds so `idea-forge` and `idea-mine` can consume them directly without re-parsing prose:

```markdown
### `idea-forge` Recombination Seeds
1. **[Seed Name]** (`Field B -> Field A`)
   - **Role:** <verb phrase, e.g. "prevent runaway feedback under delayed observation">
   - **Signature:** Input: <...> | Output: <...> | Objective: <...> | Constraint: <...>
   - **Transfer hypothesis:** Borrow `<Mechanism from Field B>` to replace `<Current mechanism in Field A>`.
   - **Where it could break (cheapest kill check):** <exact mismatch or assumption to test first>

### `idea-mine` Primary Source Candidates
- **[Title / Author / Year]** (`Tier 1`) — <URL> — *Why mine:* <the key bet or structural move inside this source>
```
