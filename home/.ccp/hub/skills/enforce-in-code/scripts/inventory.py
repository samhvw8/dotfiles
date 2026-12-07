#!/usr/bin/env python3
"""Inventory agent-facing prose, MCP configs, and transcript file-open telemetry.

Python 3 stdlib only. Classifies files into always-loaded, lazy-doc, and mcp-config,
splits SKILL.md into always-loaded frontmatter vs lazy body, and optionally scans
Claude Code / Antigravity JSONL transcripts for actual file opens.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shlex
import sys
from collections import Counter
from pathlib import Path
from typing import Any

SKIP_DIRS = {
    ".git",
    "node_modules",
    ".venv",
    "venv",
    "__pycache__",
    "dist",
    "build",
    "target",
    ".next",
    ".turbo",
    ".cache",
}

ALWAYS_LOADED_NAMES = {
    "AGENTS.md",
    "CLAUDE.md",
    "GEMINI.md",
    ".cursorrules",
    ".windsurfrules",
    ".clinerules",
}

LAZY_ROOT_PREFIXES = ("ARCHITECTURE", "CONTRIBUTING", "SPEC", "DESIGN", "RUNBOOK")
SHELL_READ_CMDS = {"cat", "head", "tail", "sed", "less", "more", "rg", "grep", "awk", "bat"}
SHELL_TOOLS = {"Bash", "run_command", "bash", "shell"}
READ_TOOLS = {"Read", "read_file", "read"}


def split_frontmatter(text: str) -> tuple[int, int]:
    """Return (frontmatter_bytes, body_bytes) for markdown with optional YAML frontmatter."""
    raw = text.encode("utf-8", errors="replace")
    lines = text.splitlines(keepends=True)
    if not lines or lines[0].strip() != "---":
        return 0, len(raw)
    for idx in range(1, len(lines)):
        if lines[idx].strip() in ("---", "..."):
            fm_bytes = "".join(lines[: idx + 1]).encode("utf-8", errors="replace")
            body_bytes = "".join(lines[idx + 1 :]).encode("utf-8", errors="replace")
            return len(fm_bytes), len(body_bytes)
    return 0, len(raw)


def classify_repo_file(rel_posix: str, name: str) -> str | None:
    """Classify a repository file path into always-loaded, lazy-doc, mcp-config, or None."""
    lower = rel_posix.lower()
    if name == ".mcp.json":
        return "mcp-config"
    if name in ALWAYS_LOADED_NAMES or rel_posix == ".github/copilot-instructions.md":
        return "always-loaded"
    if lower.startswith(".cursor/rules/") or "/.cursor/rules/" in lower:
        return "always-loaded"
    if lower.startswith(".claude/rules/") and lower.endswith(".md"):
        return "always-loaded"
    if name == "SKILL.md":
        return "skill"
    if lower.endswith(".md") or lower.endswith(".mdc"):
        if (
            lower.startswith("docs/")
            or lower.startswith(".okf/")
            or "/references/" in lower
            or lower.startswith("references/")
            or any(name.upper().startswith(p) for p in LAZY_ROOT_PREFIXES)
        ):
            return "lazy-doc"
    return None


def add_entry(
    entries: list[dict[str, Any]],
    seen_keys: set[tuple[str, str]],
    path: Path,
    category: str,
    byte_count: int,
    line_count: int,
    scope: str,
    note: str = "",
) -> None:
    resolved = str(path.resolve())
    key = (resolved, category)
    if key in seen_keys:
        return
    seen_keys.add(key)
    entries.append(
        {
            "path": str(path),
            "resolved_path": resolved,
            "category": category,
            "bytes": byte_count,
            "tokens_approx": byte_count // 4,
            "lines": line_count,
            "scope": scope,
            "note": note,
        }
    )


def process_markdown(
    entries: list[dict[str, Any]],
    seen_keys: set[tuple[str, str]],
    path: Path,
    kind: str,
    scope: str,
) -> None:
    try:
        text = path.read_text(encoding="utf-8", errors="replace")
    except OSError:
        return
    raw_bytes = len(text.encode("utf-8", errors="replace"))
    lines = text.count("\n") + (1 if text and not text.endswith("\n") else 0)
    if kind == "skill":
        fm_bytes, body_bytes = split_frontmatter(text)
        if fm_bytes > 0:
            add_entry(
                entries,
                seen_keys,
                path,
                "always-loaded",
                fm_bytes,
                0,
                scope,
                note="SKILL.md frontmatter",
            )
            add_entry(
                entries,
                seen_keys,
                path,
                "lazy-doc",
                body_bytes,
                lines,
                scope,
                note="SKILL.md body",
            )
        else:
            add_entry(entries, seen_keys, path, "lazy-doc", raw_bytes, lines, scope, note="SKILL.md")
    else:
        add_entry(entries, seen_keys, path, kind, raw_bytes, lines, scope)


def inspect_mcp_json(
    entries: list[dict[str, Any]],
    seen_keys: set[tuple[str, str]],
    mcp_summary: list[dict[str, Any]],
    path: Path,
    scope: str,
) -> None:
    try:
        raw = path.read_text(encoding="utf-8", errors="replace")
        data = json.loads(raw)
    except (OSError, json.JSONDecodeError):
        return
    servers = data.get("mcpServers") if isinstance(data, dict) else None
    if not isinstance(servers, dict):
        return
    serialized = json.dumps(servers, indent=2).encode("utf-8")
    names = sorted(servers.keys())
    mcp_summary.append(
        {
            "path": str(path),
            "scope": scope,
            "server_count": len(names),
            "servers": names,
            "config_bytes": len(serialized),
        }
    )
    add_entry(
        entries,
        seen_keys,
        path,
        "mcp-config",
        len(serialized),
        0,
        scope,
        note=f"{len(names)} MCP servers (runtime schema tokens excluded)",
    )


def scan_repo(
    target: Path,
    max_files: int,
    entries: list[dict[str, Any]],
    seen_keys: set[tuple[str, str]],
    mcp_summary: list[dict[str, Any]],
) -> int:
    visited = 0
    for root, dirs, files in os.walk(target):
        dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS)
        root_path = Path(root)
        for fname in sorted(files):
            visited += 1
            if visited > max_files:
                return visited
            fpath = root_path / fname
            rel_posix = fpath.relative_to(target).as_posix()
            kind = classify_repo_file(rel_posix, fname)
            if not kind:
                continue
            if kind == "mcp-config":
                inspect_mcp_json(entries, seen_keys, mcp_summary, fpath, "repo")
            else:
                process_markdown(entries, seen_keys, fpath, kind, "repo")
    return visited


def scan_global(
    entries: list[dict[str, Any]],
    seen_keys: set[tuple[str, str]],
    mcp_summary: list[dict[str, Any]],
    max_files: int,
) -> None:
    home = Path.home()
    claude_dir = home / ".claude"
    if (claude_dir / "CLAUDE.md").is_file():
        process_markdown(entries, seen_keys, claude_dir / "CLAUDE.md", "always-loaded", "global")

    for rules_dir in (claude_dir / "rules", home / ".ccp" / "profiles" / "default" / "rules", home / ".gemini" / "config" / "rules"):
        if rules_dir.is_dir():
            for md in sorted(rules_dir.rglob("*.md"))[:max_files]:
                process_markdown(entries, seen_keys, md, "always-loaded", "global")

    for skills_dir in (claude_dir / "skills", home / ".gemini" / "config" / "skills"):
        if not skills_dir.is_dir():
            continue
        for child in sorted(skills_dir.iterdir()):
            skill_md = child / "SKILL.md"
            if skill_md.is_file():
                process_markdown(entries, seen_keys, skill_md, "skill", "global")

    claude_json = home / ".claude.json"
    if claude_json.is_file():
        inspect_mcp_json(entries, seen_keys, mcp_summary, claude_json, "global")


def discover_auto_transcripts(target: Path) -> list[Path]:
    home = Path.home()
    found: list[Path] = []
    encoded = re.sub(r"[^A-Za-z0-9]", "-", str(target.resolve()))
    claude_proj = home / ".claude" / "projects" / encoded
    if claude_proj.is_dir():
        found.extend(sorted(claude_proj.rglob("*.jsonl")))
    agy_brain = home / ".gemini" / "antigravity-cli" / "brain"
    if agy_brain.is_dir():
        found.extend(sorted(agy_brain.glob("*/.system_generated/logs/transcript.jsonl")))
    return found


def expand_transcript_inputs(paths: list[str], target: Path, auto: bool) -> list[Path]:
    files: list[Path] = []
    for raw in paths:
        p = Path(raw).expanduser()
        if p.is_file():
            files.append(p)
        elif p.is_dir():
            files.extend(sorted(p.rglob("*.jsonl")))
    if auto:
        files.extend(discover_auto_transcripts(target))
    deduped: list[Path] = []
    seen: set[str] = set()
    for f in files:
        key = str(f.resolve())
        if key not in seen and f.is_file():
            seen.add(key)
            deduped.append(f)
    return deduped


def extract_shell_paths(cmd: str) -> list[str]:
    paths: list[str] = []
    for segment in re.split(r"[|;&\n]+", cmd):
        try:
            tokens = shlex.split(segment)
        except ValueError:
            tokens = segment.split()
        if not tokens:
            continue
        base = Path(tokens[0]).name
        if base not in SHELL_READ_CMDS:
            continue
        for tok in tokens[1:]:
            if tok.startswith("-") or "=" in tok or tok in (">", ">>", "<"):
                continue
            if "/" in tok or tok.endswith((".md", ".mdc", ".json", ".toml")):
                paths.append(tok)
    return paths


def resolve_candidate(raw_path: str, cwd: Path, target: Path) -> str | None:
    if not raw_path:
        return None
    expanded = Path(os.path.expanduser(raw_path))
    candidates = [expanded] if expanded.is_absolute() else [cwd / expanded, target / expanded]
    for cand in candidates:
        try:
            if cand.exists():
                return str(cand.resolve())
        except OSError:
            continue
    return None


def iter_tool_calls(event: dict[str, Any]) -> list[tuple[str, dict[str, Any], str]]:
    """Extract (tool_name, tool_input, cwd) pairs across Claude and AGY JSONL formats."""
    calls: list[tuple[str, dict[str, Any], str]] = []
    cwd = event.get("cwd") or ""
    if event.get("type") == "assistant":
        msg = event.get("message") or {}
        for item in msg.get("content") or []:
            if isinstance(item, dict) and item.get("type") == "tool_use":
                calls.append((str(item.get("name", "")), item.get("input") or {}, cwd))
    if "tool_name" in event and isinstance(event.get("tool_input"), dict):
        calls.append((str(event["tool_name"]), event["tool_input"], cwd))
    if event.get("type") == "tool_use" and isinstance(event.get("input"), dict):
        calls.append((str(event.get("name", "")), event["input"], cwd))
    return calls


def count_transcript_opens(transcript_files: list[Path], target: Path) -> Counter[str]:
    counts: Counter[str] = Counter()
    for tf in transcript_files:
        try:
            handle = tf.open("r", encoding="utf-8", errors="replace")
        except OSError:
            continue
        with handle:
            for line in handle:
                line = line.strip()
                if not line:
                    continue
                try:
                    event = json.loads(line)
                except json.JSONDecodeError:
                    continue
                if not isinstance(event, dict):
                    continue
                for name, inp, cwd_str in iter_tool_calls(event):
                    cwd = Path(cwd_str) if cwd_str else target
                    if name in READ_TOOLS:
                        raw = inp.get("file_path") or inp.get("Path") or inp.get("path") or ""
                        resolved = resolve_candidate(str(raw), cwd, target)
                        if resolved:
                            counts[resolved] += 1
                    elif name in SHELL_TOOLS:
                        cmd = inp.get("command") or inp.get("CommandLine") or ""
                        for raw in extract_shell_paths(str(cmd)):
                            resolved = resolve_candidate(raw, cwd, target)
                            if resolved:
                                counts[resolved] += 1
    return counts


def format_markdown(report: dict[str, Any]) -> str:
    s = report["summary"]
    lines = [
        f"# Context Inventory: `{report['target']}`",
        "",
        f"- **Always-loaded:** {s['always_loaded_bytes']} bytes (~{s['always_loaded_tokens']} tokens) across {s['always_loaded_count']} entries",
        f"- **Lazy docs/skills:** {s['lazy_doc_bytes']} bytes (~{s['lazy_doc_tokens']} tokens) across {s['lazy_doc_count']} entries",
        f"- **MCP configs:** {s['mcp_server_count']} servers ({s['mcp_config_bytes']} config bytes; runtime tool-schema tokens excluded)",
        f"- **Transcripts scanned:** {s['transcripts_scanned']} files",
        "",
        "| Path | Scope | Category | Bytes | ~Tokens | Lines | Opens | Note |",
        "|---|---|---|---:|---:|---:|---:|---|",
    ]
    for e in report["entries"]:
        opens = str(e["opens"]) if e["opens"] is not None else "-"
        lines.append(
            f"| `{e['display_path']}` | {e['scope']} | {e['category']} | {e['bytes']} | {e['tokens_approx']} | {e['lines']} | {opens} | {e['note']} |"
        )
    if report["never_opened"]:
        lines.extend(["", "## Never-Opened Files (Candidates to Prune or Merge)"])
        for item in report["never_opened"]:
            lines.append(f"- `{item['display_path']}` ({item['category']}, {item['bytes']} bytes)")
    return "\n".join(lines)


def build_report(args: argparse.Namespace) -> dict[str, Any]:
    target = Path(args.target).expanduser().resolve()
    entries: list[dict[str, Any]] = []
    seen_keys: set[tuple[str, str]] = set()
    mcp_summary: list[dict[str, Any]] = []

    scanned = scan_repo(target, args.max_files, entries, seen_keys, mcp_summary)
    if args.include_global:
        scan_global(entries, seen_keys, mcp_summary, args.max_files)

    transcripts = expand_transcript_inputs(args.transcripts, target, args.auto_transcripts)
    opens = count_transcript_opens(transcripts, target) if transcripts else Counter()
    has_telemetry = len(transcripts) > 0

    for e in entries:
        p = Path(e["path"])
        try:
            e["display_path"] = p.resolve().relative_to(target).as_posix()
        except ValueError:
            e["display_path"] = e["path"]
        e["opens"] = opens.get(e["resolved_path"], 0) if has_telemetry else None

    order = {"always-loaded": 0, "mcp-config": 1, "lazy-doc": 2}
    entries.sort(key=lambda x: (order.get(x["category"], 9), -x["bytes"], x["display_path"]))

    never_opened = []
    if has_telemetry:
        seen_paths: set[str] = set()
        for e in entries:
            if e["category"] == "mcp-config":
                continue
            if e["opens"] == 0 and e["resolved_path"] not in seen_paths:
                seen_paths.add(e["resolved_path"])
                never_opened.append(e)

    always = [e for e in entries if e["category"] == "always-loaded"]
    lazy = [e for e in entries if e["category"] == "lazy-doc"]
    summary = {
        "files_walked": scanned,
        "truncated": scanned > args.max_files,
        "always_loaded_count": len(always),
        "always_loaded_bytes": sum(e["bytes"] for e in always),
        "always_loaded_tokens": sum(e["bytes"] for e in always) // 4,
        "lazy_doc_count": len(lazy),
        "lazy_doc_bytes": sum(e["bytes"] for e in lazy),
        "lazy_doc_tokens": sum(e["bytes"] for e in lazy) // 4,
        "mcp_server_count": sum(m["server_count"] for m in mcp_summary),
        "mcp_config_bytes": sum(m["config_bytes"] for m in mcp_summary),
        "transcripts_scanned": len(transcripts),
        "never_opened_count": len(never_opened),
    }
    return {
        "target": str(target),
        "summary": summary,
        "mcp": mcp_summary,
        "entries": entries,
        "never_opened": never_opened,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Inventory agent-facing prose and transcript usage.")
    parser.add_argument("target", help="Repository or directory to inspect")
    parser.add_argument("--include-global", action="store_true", help="Also scan ~/.claude, ~/.ccp, and ~/.claude.json")
    parser.add_argument("--transcripts", action="append", default=[], help="JSONL transcript file or directory (repeatable)")
    parser.add_argument("--auto-transcripts", action="store_true", help="Auto-discover Claude/AGY transcripts for target")
    parser.add_argument("--json", action="store_true", help="Output JSON instead of Markdown")
    parser.add_argument("--max-files", type=int, default=2000, help="Max files to walk in target (default: 2000)")
    args = parser.parse_args(argv)

    target = Path(args.target).expanduser()
    if not target.is_dir():
        print(f"error: target directory does not exist: {args.target}", file=sys.stderr)
        return 2

    report = build_report(args)
    if args.json:
        print(json.dumps(report, indent=2))
    else:
        print(format_markdown(report))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
