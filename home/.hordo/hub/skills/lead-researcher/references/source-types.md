# Source Types

Searchable sources beyond GitHub, by domain, with how to query each. Pick the stack that matches the research goal — GitHub is tier-1 only for code/dev topics.

## Code / Dev / Tooling

| Source | How to query |
|--------|--------------|
| GitHub | `gh search repos/code/issues`, `gh api search/repositories` |
| Package registries | npm (`npm search`, npmjs.com), PyPI (pypi.org), crates.io, pkg.go.dev, Maven Central, Packagist, RubyGems, NuGet |
| Stack Overflow / Stack Exchange | `site:stackoverflow.com [q]`, api.stackexchange.com |
| Elite dev forums | Lobsters, HN (`site:news.ycombinator.com`), V2EX, Habr — see [elite-forums](elite-forums/overview.md) |
| Docs & changelogs | official docs, `site:` vendor, GitHub releases/CHANGELOG |

## Academic / Scientific

| Source | How to query |
|--------|--------------|
| `paperhunt` CLI (federated 5-engine search, snowballing & PDF/TeX download) | `paperhunt search --sort rrf\|cited\|velocity --year 2022-2026 --journal "<venue>" "<q>"`, `paperhunt snowball <id>`, `paperhunt get -j 4 -o <dir> <id...>`, `paperhunt bundle --clone -d <dir> <id>` (see `paper-download` & `paper-replicate` skills) |
| Parallax `science` search & full-text reader | `web_search` with `tags: ["science"]` (`focus: "<question>"`), `fetch_page` on DOI/arXiv/PMC/bioRxiv URLs |
| arXiv | `paperhunt search --source arxiv "<q>"`, arxiv.org, `site:arxiv.org` |
| OpenAlex / Semantic Scholar | `paperhunt search --source openalex "<q>"`, `paperhunt snowball <id>`, semanticscholar.org |
| PubMed / Europe PMC / PMC S3 | `paperhunt search --source epmc "<q>"`, `paperhunt get <PMCID>`, pubmed.ncbi.nlm.nih.gov |
| OpenReview / SSRN | `paperhunt search --source openreview "<q>"`, `paperhunt get --reviews <forum-id>`, `social_search platform:"openreview"` |

## Business / Market / Strategy

| Source | How to query |
|--------|--------------|
| Analyst firms | Gartner, Forrester, IDC (often paywalled — find summaries) |
| Consultancies | McKinsey, BCG, Bain, Deloitte insights pages |
| Market data | Statista, CB Insights, Crunchbase, PitchBook |
| Filings | SEC EDGAR (10-K/10-Q), annual reports, investor decks |
| People / Experts | Parallax `people_search` (plain-English description OR LinkedIn filters, not both) and `people_enrich` (profile / verified work email) |

## Product / Consumer / Reviews

| Source | How to query |
|--------|--------------|
| Software reviews | G2, Capterra, TrustRadius, Trustpilot |
| App stores | Apple App Store, Google Play (ratings + reviews) |
| Launch / buzz | Product Hunt, Reddit (subreddit-specific), YouTube reviews |
| Forums & video reviews | Parallax `social_search` + `social_thread` across `youtube` (channels + `[Transcript]`), `tiktok`, `steam` (game search), and `xenforo` / `discuz` / `discourse` forums (`base_url` required) |
| Comparison | "X vs Y" sites — verify, often affiliate-biased |

## Data / Statistics

| Source | How to query |
|--------|--------------|
| Datasets | Kaggle, HuggingFace datasets, data.world |
| Official stats | data.gov, Eurostat, World Bank, OECD, IMF, Our World in Data |

## Legal / Standards / Regulatory

| Source | How to query |
|--------|--------------|
| Standards | IETF RFCs (datatracker), ISO, W3C, ECMA |
| Gov / regulator | official `.gov` / regulator sites, EUR-Lex, Federal Register |
| Records | court records, patent search (Google Patents, USPTO) |

## News / Current Events

| Source | How to query |
|--------|--------------|
| Wire / press | Reuters, AP, trade press for the domain |
| Aggregators | Google News, specialized newsletters |

## Selection Rule

1. **Recommend** a stack for the goal → **confirm with the user** at runtime (Phase 1, the Sources line of the plan). Do not hardcode — GitHub included only if the user keeps it.
2. Within the confirmed stack: practitioner/primary > analysis > blogs > content farms.
3. Multi-domain goals combine stacks; assign each gatherer agent one stack × language.

## Related

- [elite-forums overview](elite-forums/overview.md) — per-language practitioner communities
- [language-matrix](language-matrix.md) — field → language mapping
- [lead-researcher planning](planning.md#source-priority--decided-at-runtime) — Source Priority section that loads this catalog
