# Retrieval Tools

Knowledge base for web retrieval MCP servers and APIs. Use this to understand what tools exist and recommend installations — NOT as a fixed checklist. At runtime, discover and use **all** available tools in the session.

## Tool Selection Matrix

| Need | Tool | Why |
|------|------|-----|
| Simple static page | Fetch MCP / Jina | Free, fast, sufficient |
| Search + scrape + crawl | Firecrawl MCP | Best all-rounder; autonomous agent; 80% token savings |
| Semantic search (research) | Exa MCP | Neural embedding; deep multi-turn search |
| General search | Tavily / Brave / Serper | Keyword-based; good for broad queries |
| JS-rendered / interactive | Playwright MCP | Full browser; handles auth/sessions |
| Anti-bot bypass | Scrapfly (95-98%) / Bright Data | Enterprise proxy networks |
| Geo-restricted content | UpRock (190+ countries) / Bright Data (200 loc) | Real devices / residential IPs |
| Structured platform data | Apify MCP | Pre-built extractors for 120+ domains |
| Self-hosted / private | Crawl4AI (Docker) / SearXNG | Free; no external API dependency |

## Parallax MCP: pass `focus`

When Parallax tools are present (`mcp__claude_ai_Parallax__*` in Claude Code, `parallax call <tool>` in `omp` and agy), they reach comment-level discussion
(Reddit, HN, 35+ forum/social platforms incl. YouTube channels/transcripts, TikTok, Instagram, Threads, V2EX, Zhihu, Weibo, Dcard, PTT, Steam, and XenForo/Discuz/Discourse forums via `base_url`) that
the search tools above cannot. Their output is your context budget, so:

| Call | Add |
|------|-----|
| `web_search`, `search_reddit`, `browse_subreddit`, `social_search`, `twitter_search`, `get_feed_items`, `people_search` | `focus: "<the research question, one line>"` |
| `get_comments`, `get_post`, `social_thread` | `focus` too — the thread comes back as the matching comments plus their parents |
| `fetch_page`, `batch_fetch` | `query` instead (same judge, returns only the relevant passages) |
| `people_enrich` | LinkedIn profile and/or verified work email from LinkedIn `url` or `first_name` + `last_name` + `company_domain` (no `focus`) |

- `focus` is a topic in plain words, not the search keywords: `"real-world latency of X under load"`, not `"X benchmark"`.
- With `focus`, `limit` means that many *relevant* items; the header says `kept N of M`.
- **`kept 0 of M` means the focus was too narrow, not that nothing exists.** Broaden it once; only then retry without it.
- Skip `focus` only for title-only scans (`include_body=false`) or when you want the whole list.


### Free ($0/mo)

```
Fetch MCP        — simple pages (built-in)
TinyFish MCP     — search (5/min) + JS-rendered fetch (25/min; already built into Parallax via `engines: ["tinyfish"]` and automatic `web_search`/`fetch_page` fallback)
Playwright MCP   — browser automation (MIT)
Exa              — 1K semantic searches/mo
```

### Recommended (~$25/mo)

```
Firecrawl Hobby  — $16/mo, 3K credits (search+scrape+crawl+agent)
Exa free tier    — 1K req/mo semantic search
Playwright       — $0, browser automation
```

### Enterprise (variable)

```
Bright Data MCP  — 150M+ IPs, 200 geo-locations, 60+ tools
Scrapfly MCP     — 95-98% anti-bot bypass rates
```

## Escalation Pattern

```
1. Try Fetch MCP / Jina (free, simple)
   ↓ blocked or JS-rendered?
2. Try Firecrawl / TinyFish (search + scrape)
   ↓ anti-bot wall?
3. Try Scrapfly / Bright Data (proxy bypass)
   ↓ geo-restricted?
4. Try UpRock / Bright Data with country targeting
```

## Academic Papers & Paywalled Research (`paperhunt`)

| Source / Tool | For |
|---------------|-----|
| `paperhunt search [flags] "<query>"` | Federated 5-engine search (OpenAlex, Europe PMC, arXiv, OpenReview, Crossref) with RRF + citation velocity ranking, `--journal`, `--year`, `--oa-only`, and `-d` parallel PDF download |
| `paperhunt snowball <id>` | Bidirectional citation graph traversal (backward references + forward citations via OpenAlex) |
| `paperhunt get -j 4 -o <dir> <id...>` | Multi-tier PDF waterfall: arXiv, bioRxiv/medRxiv (`Accept-Encoding: identity`), PMC AWS S3 (`pmc-oa-opendata`), OpenReview, OpenAlex/Unpaywall, two-source title-to-preprint fallback, and Sci-Hub Altcha PoW / Anna's Archive |
| `paperhunt bundle --clone -d <dir> <id>` | Full replication bundle: `paper.pdf`, unpacked arXiv `tex/`, OpenReview `reviews.md`, PMC XML, and shallow-cloned GitHub/HF code repo (`code/`) |
| Archive.org Wayback Machine | Historical web snapshots |

## Anti-Bot Bypass Rates

| Tool | Cloudflare | Akamai | DataDome | Imperva |
|------|-----------|--------|----------|---------|
| Scrapfly | 98% | 97% | 96% | 96% |
| Bright Data | High | High | High | High |
| Crawl4AI | 3-tier auto-escalation | - | - | - |
| Firecrawl | Moderate | Moderate | - | - |

## Related

- [SKILL.md](../SKILL.md) — main research methodology
- [language-matrix.md](language-matrix.md) — country/language selection
