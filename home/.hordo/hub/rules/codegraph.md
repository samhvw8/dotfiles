---
description: Route structural code questions to the Panograph MCP graph tools instead of grep
alwaysApply: true
---

# Panograph (Code Graph)

`pano_query` (`mcp__panograph__pano_query`; how to call it in each harness: "Reaching a tool" in `rules/eval-and-tools.md`) answers code questions from a symbol graph: one call returns the relevant verbatim source, cross-tier call/HTTP/topic/SQL flows (`A ~> B`), and a blast-radius summary. Pair with `pano_impact` (`action`: `blast`, `simulate`, `tests`) and `pano_audit` (`action`: `health`, `contracts`, `dead_code`, `unreachable_files`, `cycles`, `communities`, `chokepoints`, `bridges`).

- **Code question → Panograph:** how X works or reaches Y (`A ~> B`), what calls X (`<-`), what breaks if X changes (`pano_impact`), mapping an unfamiliar area (`mode: "map"`).
- **Text question → grep/glob:** log strings, config keys, TODOs, file names.
- Open a file directly only to edit it, or when it isn't code.
- Pass `project_path` for another indexed repo. `.panograph/` auto-syncs on every query. In polyrepo umbrellas, default queries search all nested repos with a `1.30x` caller-location boost; narrow opt-in with `scope: "repo:."`, `repo:<name|glob|.>`, or CLI `--in-repo <name|glob|.>`.
- **No MCP tool** (headless agy, opencode, or a subagent without it): run `pano find "<selector or question>"`, `pano blast <target>`, `pano simulate <target> --sim <kind>`, or `pano check` in the shell — same graph.
- **Trust the result.** Don't re-check it with grep. Read a file only when a staleness warning names it. Pass your previous `epoch` to `pano_query` to compress unchanged bodies to `@seen`.
- **Gaps:** when a result shows gaps, ask `pano_query` again with those names before you open the file.
- **After moving, splitting or merging modules:** run `pano check --cycles` (or `pano_audit(action="cycles")`) and fix any new cycle the change made.
- **Legacy `.codegraph/` repos:** Panograph opens legacy `.codegraph/codegraph.db` strictly read-only (edits do **not** auto-sync and `.scm`/worktree overlays are inactive). Tell the user and ask before running `pano init` (`pano index`) or `pano migrate` to upgrade.
- **No index (`.panograph/` absent)?** Tell the user and ask before running `pano init` (`pano index`) — indexing is always the user's call.
- A broad multi-file sweep belongs in a subagent with `pano_query` / `pano find` named.
