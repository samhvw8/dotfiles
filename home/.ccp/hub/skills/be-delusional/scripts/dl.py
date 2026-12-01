#!/usr/bin/env python3
"""Oracle lock, empirical ledger, boundary/surface guard, and wall gate (be-delusional Gen-3 X).
Zero-dependency Python 3.9+ stdlib CLI. Default ledger: .delusional/ledger.json.
"""
from __future__ import annotations

import argparse, ast, datetime as dt, fnmatch, glob as globmod, hashlib, json, math
import os, platform, re, shlex, statistics, subprocess, sys, time
from pathlib import Path
from typing import Any

DEFAULT_LEDGER = ".delusional/ledger.json"
IGNORE_DIRS = set(".git .delusional __pycache__ .pytest_cache .hypothesis .mypy_cache .ruff_cache .venv venv node_modules target dist build .tox .nox".split())
IGNORE_FILES = {".DS_Store", "REPORT.md", "proof-packet.md"}
DEP_FILES = set(
    "package.json package-lock.json pnpm-lock.yaml yarn.lock bun.lockb pyproject.toml requirements.txt setup.py setup.cfg "
    "Pipfile poetry.lock uv.lock Cargo.toml Cargo.lock go.mod go.sum Gemfile Gemfile.lock pom.xml build.gradle build.gradle.kts composer.json mix.exs deno.json flake.nix".split()
)
RUNTIME_FILES = set("Dockerfile Containerfile .tool-versions .python-version .nvmrc .node-version mise.toml .mise.toml runtime.txt rust-toolchain rust-toolchain.toml".split())
CODE_EXTS = set(".py .pyi .pyx .c .h .cc .cpp .hpp .rs .go .js .mjs .cjs .ts .tsx .jsx .zig .java .kt .rb .php .cs .swift .scala .ex .exs .hs .ml .lua .pl .r .jl .s .asm".split())
TRIVIAL_BINS = set(
    "true false : exit yes sleep printenv test [ [[ pwd date hostname whoami seq echo printf cat tac head tail tee wc "
    "sort uniq tr cut nl rev basename dirname touch ls read set export unset cd shift return source .".split()
)
WRAPPERS = set("env time nice nohup command exec timeout stdbuf caffeinate".split())
SHELLS = set("sh bash zsh dash ksh fish".split())
PYTHONS = re.compile(r"^(python|python3|python3\.\d+|pypy|pypy3)$")
NODES = {"node", "deno", "bun"}
PURE_MODULES = set(
    "json sys os math time random re itertools functools statistics collections string decimal fractions operator "
    "textwrap datetime pprint typing dataclasses enum hashlib base64 struct copy numbers cmath".split()
)
IO_CALLS = set(
    "open exec eval compile __import__ input read_text read_bytes listdir scandir walk glob iglob rglob stat exists "
    "isfile isdir system popen run call check_call check_output Popen urlopen load loads_file getenv".split()
)
IO_NAMES = {"argv", "stdin", "environ", "subprocess", "Path"}
REDIRECTS = {">", ">>", "<", "<<", ">&", "&>", "<&", ">|", "<<<"}
CRASH_PATTERNS = ("SyntaxError:", "IndentationError:", "TabError:", "ModuleNotFoundError:", "FileNotFoundError:", "command not found")
BOUNDARIES = ("commitment", "language", "dependency", "runtime", "architecture", "vendor", "product", "data", "external")
MAX_SNAP_BYTES = 2 * 1024 * 1024


# --- helpers ---

def die(msg: str, code: int = 2) -> int:
    print(msg, file=sys.stderr)
    return code

def utc_now() -> str:
    return dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()

def count_lines(path: Path) -> int:
    try:
        data = path.read_bytes()
    except OSError:
        return 0
    return 0 if b"\x00" in data[:4096] else data.count(b"\n") + (1 if data and not data.endswith(b"\n") else 0)

def percentile(sv: list[float], p: float) -> float:
    k = (len(sv) - 1) * (p / 100.0)
    f, c = math.floor(k), math.ceil(k)
    return sv[int(k)] if f == c else sv[f] * (c - k) + sv[c] * (k - f)

def load_ledger(path: Path) -> dict[str, Any]:
    if not path.is_file():
        raise SystemExit(die(f"error: ledger not found: {path}"))
    return json.loads(path.read_text(encoding="utf-8"))

def save_ledger(path: Path, data: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")

def rel_or_abs(p: Path, root: Path) -> str:
    try:
        return p.resolve().relative_to(root.resolve()).as_posix()
    except ValueError:
        return str(p.resolve())

def gmatch(rel: str, pats: list[str]) -> bool:
    return any(fnmatch.fnmatch(rel, pat) or fnmatch.fnmatch(os.path.basename(rel), pat) for pat in pats)

def is_test_or_config(rel: str) -> bool:
    parts = rel.lower().split("/")
    name = parts[-1]
    if any(p in ("tests", "test", "spec", "specs", "checks", "fixtures", "docs", "doc", "bench", "benchmarks") for p in parts[:-1]):
        return True
    if name.startswith("test_") or name.endswith("_test.py") or ".test." in name or ".spec." in name:
        return True
    return Path(name).suffix not in CODE_EXTS

def walk_workspace(root: Path, extra_ignore: set[str] | None = None) -> dict[str, list[Any]]:
    snap: dict[str, list[Any]] = {}
    root_res = root.resolve()
    ign = IGNORE_FILES | (extra_ignore or set())
    for dp, dns, fns in os.walk(root_res):
        dns[:] = sorted(d for d in dns if d not in IGNORE_DIRS and not d.startswith(".delusional"))
        for fn in sorted(fns):
            if fn in ign or fn.endswith(".pyc"):
                continue
            full = Path(dp) / fn
            rel = full.relative_to(root_res).as_posix()
            if full.is_symlink():
                snap[rel] = ["link:" + os.readlink(full), 0]
                continue
            try:
                if full.stat().st_size > MAX_SNAP_BYTES:
                    continue
            except OSError:
                continue
            snap[rel] = [sha256_file(full), count_lines(full)]
    return snap

def scan_declared_versions(root: Path) -> list[str]:
    found: list[str] = []
    for fname, pat, lbl in [
        ("pyproject.toml", r'requires-python\s*=\s*["\']([^"\']+)["\']', "python"),
        ("setup.cfg", r"python_requires\s*=\s*([^\n#]+)", "python"),
        ("go.mod", r"^go\s+([0-9.]+)", "go"),
        ("Cargo.toml", r'rust-version\s*=\s*["\']([^"\']+)["\']', "rust"),
    ]:
        p = root / fname
        if p.is_file():
            m = re.search(pat, p.read_text(encoding="utf-8", errors="ignore"), re.MULTILINE)
            if m:
                found.append(f"{fname}: {lbl} {m.group(1).strip()}")
    pkg = root / "package.json"
    if pkg.is_file():
        try:
            for k, v in (json.loads(pkg.read_text(encoding="utf-8")).get("engines") or {}).items():
                found.append(f"package.json: {k} {v}")
        except Exception:
            pass
    for fn in (".python-version", ".nvmrc", ".node-version", "runtime.txt"):
        p = root / fn
        if p.is_file():
            lines = p.read_text(encoding="utf-8", errors="ignore").strip().splitlines()
            if lines:
                found.append(f"{fn}: {lines[0].strip()}")
    for fn in (".tool-versions", "mise.toml", ".mise.toml"):
        p = root / fn
        if p.is_file():
            for ln in p.read_text(encoding="utf-8", errors="ignore").splitlines():
                s = ln.strip()
                if s and not s.startswith(("#", "[")) and (fn == ".tool-versions" or "=" in s):
                    found.append(f"{fn}: {s[:60]}")
                    if len(found) >= 12:
                        break
    return found

def run_sub(cmd: Any, cwd: str | None, timeout: int, shell: bool = True, env: dict[str, str] | None = None) -> subprocess.CompletedProcess[str]:
    return subprocess.run(cmd, shell=shell, cwd=cwd, env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, timeout=timeout)


# --- anti-noop analyzer (from G, tightened shlex/AST) ---

def _segments(cmd: str) -> list[list[str]]:
    lex = shlex.shlex(cmd, posix=True, punctuation_chars="|&;()<>")
    lex.whitespace_split = True
    segs, cur, skip = [], [], False
    for tok in lex:
        if skip:
            skip = False; continue
        if tok in REDIRECTS:
            skip = True; continue
        if tok in ("&&", "||", ";", "|", "&", "(", ")", ";;", "|&", "{", "}"):
            if cur:
                segs.append(cur)
            cur = []; continue
        cur.append(tok)
    if cur:
        segs.append(cur)
    return segs

def _strip_assign(toks: list[str]) -> list[str]:
    i = 0
    while i < len(toks) and re.match(r"^[A-Za-z_][A-Za-z0-9_]*=", toks[i]):
        i += 1
    return toks[i:]

def inline_code_trivial(code: str) -> bool:
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return False
    nodes = list(ast.walk(tree))
    local = {n.id for n in nodes if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store)}
    local |= {n.name for n in nodes if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef))}
    local |= {n.arg for n in nodes if isinstance(n, ast.arg)}
    for node in nodes:
        if isinstance(node, ast.Import) and any(a.name.split(".")[0] not in PURE_MODULES for a in node.names):
            return False
        if isinstance(node, ast.ImportFrom) and ((node.module or "").split(".")[0] not in PURE_MODULES or node.level):
            return False
        if isinstance(node, ast.Call):
            f = node.func
            if (isinstance(f, ast.Name) and f.id in IO_CALLS and f.id not in local) or (isinstance(f, ast.Attribute) and f.attr in IO_CALLS):
                return False
        if isinstance(node, (ast.Name, ast.Attribute)) and getattr(node, "id", getattr(node, "attr", "")) in IO_NAMES:
            return False
    return True

def _substitutions(cmd: str) -> list[str]:
    out, i, n, sq, dq = [], 0, len(cmd), False, False
    while i < n:
        ch = cmd[i]
        if sq:
            sq = ch != "'"
        elif ch == "\\":
            i += 1
        elif ch == "'" and not dq:
            sq = True
        elif ch == '"':
            dq = not dq
        elif ch == "#" and not dq and (i == 0 or cmd[i - 1].isspace()):
            j = cmd.find("\n", i)
            i = n if j < 0 else j; continue
        elif cmd.startswith("$(", i) or ch == "`":
            j, depth = (i + 2, 1) if ch == "$" else (i + 1, 0)
            while j < n and (depth if ch == "$" else cmd[j] != "`"):
                if ch == "$":
                    depth += {"(": 1, ")": -1}.get(cmd[j], 0)
                j += 1
            out.append(cmd[i + (2 if ch == "$" else 1):(j - 1 if ch == "$" else j)])
            i = j + (0 if ch == "$" else 1); continue
        i += 1
    return out

def analyze_cmd(cmd: str, depth: int = 0) -> tuple[bool, str]:
    if not cmd or not cmd.strip():
        return False, "empty command"
    if depth > 4:
        return False, "nested >4 levels deep; flatten into a script"
    try:
        segs = _segments(cmd)
    except ValueError as e:
        return False, f"bad shell syntax: {e}"
    real = ["substitution " + s.strip()[:40] for s in _substitutions(cmd) if s.strip() and analyze_cmd(s, depth + 1)[0]]
    for seg in segs:
        toks = _strip_assign(seg)
        while toks and os.path.basename(toks[0]) in WRAPPERS:
            w = os.path.basename(toks[0]); toks = toks[1:]
            while toks and toks[0].startswith("-"):
                toks = toks[1:]
            if w == "timeout" and toks:
                toks = toks[1:]
            toks = _strip_assign(toks)
        if not toks:
            continue
        exe, args = os.path.basename(toks[0]), toks[1:]
        if exe in TRIVIAL_BINS:
            continue
        if exe in SHELLS:
            if "-c" in args:
                if analyze_cmd((args + [""])[args.index("-c") + 1], depth + 1)[0]:
                    real.append(exe + " -c")
            elif args and args[0] != "/dev/null" and not args[0].startswith("-"):
                real.append(f"{exe} {args[0]}")
        elif PYTHONS.match(exe):
            if "-c" in args:
                if not inline_code_trivial((args + [""])[args.index("-c") + 1]):
                    real.append("python -c")
            else:
                rest = [x for x in args if not x.startswith("-")]
                if "-m" in args or (rest and rest[0] != "/dev/null"):
                    real.append(f"{exe} {' '.join(args[:2])}")
        elif exe in NODES:
            flag = "-e" if "-e" in args else ("--eval" if "--eval" in args else None)
            if flag:
                if re.search(r"require\s*\(|\bimport\b|readFile|child_process|process\.argv|fetch\(|assert", (args + [""])[args.index(flag) + 1]):
                    real.append(exe + " -e")
            elif args:
                real.append(f"{exe} {args[0]}")
        else:
            real.append(exe)
    if not real:
        return False, f"no-op or constant-output command rejected: {cmd!r}"
    return True, "real: " + ", ".join(real[:4])


# --- lock, math, surface, boundaries ---

def check_oracle_lock(ledger: dict[str, Any]) -> tuple[bool, list[tuple[str, str, str]]]:
    bad: list[tuple[str, str, str]] = []
    for raw, exp in ledger.get("locked_oracles", {}).items():
        p = Path(raw)
        if not p.is_file():
            bad.append((raw, exp, "MISSING"))
        else:
            act = sha256_file(p)
            if act != exp:
                bad.append((raw, exp, act))
    return (not bad), bad

def enforce_lock(ledger: dict[str, Any]) -> None:
    ok, bad = check_oracle_lock(ledger)
    if not ok:
        print("FAIL (ORACLE_TAMPERED): locked oracle file was modified or deleted!", file=sys.stderr)
        for p, exp, act in bad:
            print(f"  {p}: expected {exp[:16]} got {act[:16]}", file=sys.stderr)
        raise SystemExit(1)

def get_baseline(ledger: dict[str, Any]) -> dict[str, Any] | None:
    return next((m for m in ledger.get("measurements", []) if m.get("rung") == 0), None)

def valid_post_fix(ledger: dict[str, Any]) -> list[tuple[int, dict[str, Any]]]:
    ms = ledger.get("measurements", [])
    start = max((i for i, m in enumerate(ms) if m.get("correctness_fix")), default=0)
    return [(i, m) for i, m in enumerate(ms) if i >= start and m.get("oracle_passed", True)]

def best_measurement(ledger: dict[str, Any]) -> tuple[int, dict[str, Any]] | None:
    cand = valid_post_fix(ledger)
    if not cand:
        return None
    if ledger["metric"]["direction"] == "lower":
        return min(cand, key=lambda im: (im[1]["value"], im[1]["rung"], im[0]))
    return max(cand, key=lambda im: (im[1]["value"], -im[1]["rung"], -im[0]))

def compute_delta(direction: str, base: float | None, val: float) -> dict[str, Any]:
    if base is None:
        return {"improvement_factor": None, "improvement_factor_inf": False, "cut_pct": None}
    if direction == "lower":
        fac = (base / val) if val > 0 else (float("inf") if base > 0 else 1.0)
        cut = ((base - val) / base * 100.0) if base != 0 else 0.0
    else:
        fac = (val / base) if base > 0 else (float("inf") if val > 0 else 1.0)
        cut = ((val - base) / base * 100.0) if base != 0 else 0.0
    return {"improvement_factor": None if math.isinf(fac) else round(fac, 4), "improvement_factor_inf": math.isinf(fac), "cut_pct": round(cut, 4)}

def is_spec_met(spec: dict[str, Any], direction: str, val: float, base: float | None) -> bool:
    eps = 1e-9
    if spec.get("target_value") is not None:
        tv = float(spec["target_value"])
        if (direction == "lower" and val > tv + eps) or (direction == "higher" and val < tv - eps):
            return False
    if spec.get("target_factor") is not None:
        if base is None:
            return False
        fac = ((base / val) if val > 0 else (float("inf") if base > 0 else 1.0)) if direction == "lower" else (
            (val / base) if base > 0 else (float("inf") if val > 0 else 1.0))
        if fac + eps < float(spec["target_factor"]):
            return False
    if spec.get("target_cut_pct") is not None:
        if base is None or base == 0:
            return False
        cut = ((base - val) if direction == "lower" else (val - base)) / base * 100.0
        if cut + eps < float(spec["target_cut_pct"]):
            return False
    return True

def is_target_met(ledger: dict[str, Any], val: float, base: float | None) -> bool:
    return is_spec_met(ledger["target"], ledger["metric"]["direction"], val, base)

def is_ask_met(ledger: dict[str, Any], val: float, base: float | None) -> bool | None:
    ask = ledger.get("ask_target") or {}
    if not any(ask.get(k) is not None for k in ("target_value", "target_factor", "target_cut_pct")):
        return None
    return is_spec_met(ask, ledger["metric"]["direction"], val, base)

def locked_rel_set(ledger: dict[str, Any]) -> set[str]:
    root = Path(ledger.get("workdir", ".")).resolve()
    return {rel_or_abs(Path(p), root) for p in ledger.get("locked_oracles", {})}

def referenced_scripts(ledger: dict[str, Any]) -> set[str]:
    cmds = [ledger.get("unbroken_cmd") or "", (ledger.get("pinned_metric") or {}).get("cmd", "")]
    cmds += [c.get("cmd", "") for c in ledger.get("checks", [])]
    if ledger.get("wall"):
        cmds.append(ledger["wall"].get("evidence_cmd", ""))
    root, refs = Path(ledger.get("workdir", ".")).resolve(), set()
    for cmd in cmds:
        try:
            toks = shlex.split(cmd)
        except ValueError:
            toks = cmd.split()
        for t in toks:
            if t and not t.startswith("-"):
                p = Path(t) if os.path.isabs(t) else (root / t)
                if p.is_file():
                    refs.add(rel_or_abs(p, root))
    return refs

def compute_surface_and_boundaries(ledger: dict[str, Any], cur_snap: dict[str, list[Any]]) -> dict[str, Any]:
    base_snap = ledger.get("baseline_snapshot", {})
    locked, helpers = locked_rel_set(ledger), referenced_scripts(ledger)
    base_exts = {Path(k).suffix for k in base_snap if Path(k).suffix in CODE_EXTS}
    approved = set(ledger.get("allowed_boundaries", [])) | {
        d["boundary"] for d in ledger.get("decisions", []) if d.get("status") == "approved"
    }
    prod, nonprod, unapproved = [], [], []
    for rel in sorted(set(base_snap) | set(cur_snap)):
        if rel in locked:
            continue
        b, c = base_snap.get(rel), cur_snap.get(rel)
        if b == c:
            continue
        kind = "added" if b is None else ("deleted" if c is None else "modified")
        dl = (c[1] if c else 0) - (b[1] if b else 0)
        (nonprod if (is_test_or_config(rel) or rel in helpers) else prod).append((rel, kind, dl))
        if rel in helpers:
            continue
        bn, ext = os.path.basename(rel), Path(rel).suffix
        if bn in DEP_FILES and "dependency" not in approved:
            unapproved.append(f"dependency ({rel})")
        if bn in RUNTIME_FILES and "runtime" not in approved:
            unapproved.append(f"runtime ({rel})")
        if kind == "added" and base_exts and ext in CODE_EXTS and ext not in base_exts and "language" not in approved:
            unapproved.append(f"language ({rel}, new ext {ext})")
    return {"prod": prod, "nonprod": nonprod, "unapproved_boundaries": sorted(set(unapproved))}

def detect_stale_files(ledger: dict[str, Any], best: dict[str, Any], cur_snap: dict[str, list[Any]]) -> list[str]:
    snap_best = best.get("file_hashes") or {}
    if not snap_best:
        return []
    scope, locked, helpers = ledger.get("scope") or [], locked_rel_set(ledger), referenced_scripts(ledger)
    stale = [
        rel for rel, hb in snap_best.items()
        if rel not in locked and rel not in helpers and (not scope or gmatch(rel, scope)) and cur_snap.get(rel) != hb
    ]
    if scope:
        stale += [rel for rel in cur_snap if rel not in snap_best and rel not in locked and rel not in helpers and gmatch(rel, scope)]
    return sorted(set(stale))


# --- subcommands ---

def expand_oracles(patterns: list[str], workdir: Path) -> dict[str, str]:
    locked: dict[str, str] = {}
    for raw in patterns:
        p = Path(raw)
        if not p.is_absolute() and ((workdir / raw).exists() or any(ch in raw for ch in "*?[")):
            p = workdir / raw
        files: list[Path] = []
        if any(ch in str(p) for ch in "*?["):
            files = [m for m in sorted(Path(x).resolve() for x in globmod.glob(str(p), recursive=True))
                     if m.is_file() and not any(part in IGNORE_DIRS for part in m.parts)]
        elif p.is_dir():
            for dp, dns, fns in os.walk(p.resolve()):
                dns[:] = [d for d in sorted(dns) if d not in IGNORE_DIRS]
                files.extend(Path(dp) / fn for fn in sorted(fns) if fn not in IGNORE_FILES and not fn.endswith(".pyc"))
        elif p.is_file():
            files = [p.resolve()]
        if not files:
            raise SystemExit(die(f"error: oracle path matched no files: {raw}"))
        for f in files:
            locked[str(f)] = sha256_file(f)
    return locked

def cmd_init(a: argparse.Namespace) -> int:
    if a.target_value is None and a.target_factor is None and a.target_cut_pct is None:
        return die("error: supply at least one of --target-value, --target-factor, or --target-cut-pct")
    if a.ask_factor is not None and a.target_factor is not None and a.target_factor < a.ask_factor:
        return die(f"error: --target-factor ({a.target_factor}) is below --ask-factor ({a.ask_factor})")
    if a.ask_cut_pct is not None and a.target_cut_pct is not None and a.target_cut_pct < a.ask_cut_pct:
        return die(f"error: --target-cut-pct ({a.target_cut_pct}) is below --ask-cut-pct ({a.ask_cut_pct})")
    if a.ask_value is not None and a.target_value is not None:
        if (a.direction == "lower" and a.target_value > a.ask_value) or (a.direction == "higher" and a.target_value < a.ask_value):
            return die(f"error: --target-value ({a.target_value}) is less ambitious than --ask-value ({a.ask_value})")
    if a.unbroken_cmd:
        ok, reason = analyze_cmd(a.unbroken_cmd)
        if not ok:
            return die(f"error: --unbroken-cmd rejected: {reason}")
    workdir = Path(a.workdir).resolve()
    locked = expand_oracles(a.oracle, workdir)
    declared = scan_declared_versions(workdir)
    ledger_path = Path(a.ledger).resolve()
    save_ledger(ledger_path, {
        "schema_version": 3, "created_at": utc_now(), "platform": platform.platform(),
        "python": platform.python_version(), "workdir": str(workdir),
        "ask": a.ask, "delusional_target": a.delusional_target,
        "metric": {"name": a.metric, "unit": a.unit, "direction": a.direction},
        "target": {"target_value": a.target_value, "target_factor": a.target_factor, "target_cut_pct": a.target_cut_pct},
        "ask_target": {"target_value": a.ask_value, "target_factor": a.ask_factor, "target_cut_pct": a.ask_cut_pct},
        "unbroken_cmd": a.unbroken_cmd, "scope": a.scope or [],
        "allowed_boundaries": sorted(set(a.allow_boundary or [])),
        "declared_versions": declared, "locked_oracles": locked,
        "baseline_snapshot": walk_workspace(workdir, extra_ignore={ledger_path.name}), "pinned_metric": None,
        "measurements": [], "checks": [], "decisions": [], "wall": None,
    })
    print(f"Initialized ledger: {ledger_path}\nLocked {len(locked)} oracle file(s):")
    for k, v in locked.items():
        print(f"  {v[:16]}  {rel_or_abs(Path(k), workdir)}")
    if declared:
        print("Declared project versions (do not exceed these):\n" + "\n".join(f"  - {d}" for d in declared))
    return 0

def cmd_verify_lock(a: argparse.Namespace) -> int:
    ledger = load_ledger(Path(a.ledger))
    enforce_lock(ledger)
    print(f"OK: all {len(ledger.get('locked_oracles', {}))} locked oracle file(s) match SHA-256.")
    return 0

def parse_last_number(stdout: str) -> float:
    lines = [ln.strip() for ln in stdout.splitlines() if ln.strip()]
    if not lines:
        raise ValueError("empty stdout")
    m = re.search(r"[-+]?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?", lines[-1])
    if not m:
        raise ValueError(f"no number on last line: {lines[-1]!r}")
    return float(m.group(0))

def cmd_measure(a: argparse.Namespace) -> int:
    lp = Path(a.ledger).resolve()
    ledger = load_ledger(lp)
    enforce_lock(ledger)
    if not (0 <= a.rung <= 5):
        return die("error: --rung must be between 0 (baseline) and 5")
    base, pinned = get_baseline(ledger), ledger.get("pinned_metric")
    if a.rung > 0 and (base is None or pinned is None):
        return die("error: record Rung 0 (baseline) before recording positive rungs")

    if a.rung == 0:
        if not a.mode or not a.cmd:
            return die("error: Rung 0 requires --mode and --cmd")
        ok, reason = analyze_cmd(a.cmd)
        if not ok:
            return die(f"error: --cmd rejected: {reason}")
        if a.mode == "json_value" and not a.json_metric:
            return die("error: --json-metric is required when --mode json_value")
        mode, cmd, jkey = a.mode, a.cmd, a.json_metric
        use_shell = a.shell if a.shell is not None else (mode != "time_ms")
        if mode == "time_ms" and not use_shell and re.search(r"(?:^|\s)(\||&&|\|\||;|>|<)(?:\s|$)", cmd):
            return die("error: time_ms runs without a shell; put shell operators in a script or pass --shell")
        druns = {"time_ms": 7, "json_value": 1, "last_number": 1, "fail_rate": 20, "pass_rate": 20}[mode]
        runs = a.runs if a.runs is not None else druns
        warmup = a.warmup if a.warmup is not None else (1 if mode == "time_ms" else 0)
        pinned = {"mode": mode, "cmd": cmd, "json_metric": jkey, "shell": use_shell, "runs": runs, "warmup": warmup}
    else:
        assert pinned is not None
        if a.mode and a.mode != pinned["mode"]:
            return die(f"error: cannot change pinned --mode ({pinned['mode']}) after Rung 0")
        if a.cmd and a.cmd != pinned["cmd"]:
            return die("error: cannot change pinned --cmd after Rung 0; start a new ledger if the metric changed")
        mode, cmd, jkey = pinned["mode"], pinned["cmd"], pinned.get("json_metric")
        use_shell = pinned["shell"] if a.shell is None else a.shell
        runs = a.runs if a.runs is not None else pinned["runs"]
        warmup = a.warmup if a.warmup is not None else pinned["warmup"]

    cwd = str(Path(a.cwd).resolve()) if a.cwd else ledger.get("workdir")
    workdir = Path(ledger.get("workdir", ".")).resolve()

    if ledger.get("unbroken_cmd"):
        try:
            ur = run_sub(ledger["unbroken_cmd"], cwd, a.timeout, shell=True)
            urc = ur.returncode
            uerr = (ur.stderr or ur.stdout).strip()[-500:]
        except subprocess.TimeoutExpired:
            urc, uerr = 124, f"exceeded {a.timeout}s"
        if urc != 0:
            ledger["measurements"].append({
                "timestamp": utc_now(), "rung": a.rung, "label": a.label, "mode": mode, "cmd": cmd,
                "value": None, "oracle_passed": False, "unbroken_returncode": urc,
                "target_met": False, "hypothesis": a.hypothesis, "change": a.change,
            })
            save_ledger(lp, ledger)
            return die(f"FAIL (UNBROKEN_FAILED): unbroken_cmd exited {urc}:\n{uerr}", 1)

    exec_cmd: Any = cmd if use_shell else shlex.split(cmd)
    num_mode = mode in ("time_ms", "json_value", "last_number")
    samples: list[float] = []
    pass_n = fail_n = 0
    last_out = ""
    t_total = time.perf_counter()
    for i in range(warmup + runs):
        t0 = time.perf_counter()
        try:
            res = run_sub(exec_cmd, cwd, a.timeout, shell=use_shell)
        except subprocess.TimeoutExpired:
            return die(f"error: verifier exceeded {a.timeout}s", 124)
        dt_ms = (time.perf_counter() - t0) * 1000.0
        if num_mode and res.returncode != 0:
            tag = "warmup" if i < warmup else "verifier"
            return die(f"error: {tag} failed (exit {res.returncode}):\n{(res.stderr or res.stdout).strip()[-500:]}", res.returncode)
        if i < warmup:
            continue
        last_out = res.stdout.strip()
        if mode == "time_ms":
            samples.append(dt_ms)
        elif mode == "last_number":
            try:
                samples.append(parse_last_number(last_out))
            except Exception as exc:
                return die(f"error: last_number parse failed: {exc}")
        elif mode == "json_value":
            lines = [ln for ln in last_out.splitlines() if ln.strip()]
            try:
                samples.append(float(json.loads(lines[-1])[jkey]))
            except Exception as exc:
                return die(f"error: JSON key '{jkey}' parse failed: {exc}")
        else:
            pass_n += int(res.returncode == 0); fail_n += int(res.returncode != 0); samples.append(dt_ms)

    elapsed_ms = (time.perf_counter() - t_total) * 1000.0
    if num_mode:
        sv = sorted(samples)
        val = round(statistics.median(sv), 4)
        iqr = round(percentile(sv, 75) - percentile(sv, 25), 4)
        stats: dict[str, Any] = {"median": val, "p95": round(percentile(sv, 95), 4), "iqr": iqr, "min": round(sv[0], 4), "max": round(sv[-1], 4)}
        if mode == "time_ms" and val > 0 and (iqr / abs(val)) > 0.05:
            print(f"NOTE: timing spread IQR/median = {iqr/abs(val)*100:.1f}% (>5%). Consider higher --runs.", file=sys.stderr)
    else:
        val = round(((fail_n if mode == "fail_rate" else pass_n) / runs) * 100.0, 4)
        stats = {"pass_count": pass_n, "fail_count": fail_n, "runs": runs, f"{mode}_pct": val}

    base_val = base["value"] if base is not None else (val if a.rung == 0 else None)
    cur_snap = walk_workspace(workdir, extra_ignore={lp.name})
    if a.rung == 0:
        ledger["pinned_metric"] = pinned
    entry = {
        "timestamp": utc_now(), "rung": a.rung, "label": a.label, "mode": mode, "cmd": cmd, "cwd": cwd,
        "warmup": warmup, "runs": runs, "value": val, "stats": stats,
        "delta_vs_baseline": compute_delta(ledger["metric"]["direction"], base_val, val),
        "target_met": is_target_met(ledger, val, base_val), "oracle_passed": True,
        "correctness_fix": a.correctness_fix, "hypothesis": a.hypothesis, "change": a.change,
        "elapsed_ms": round(elapsed_ms, 2), "stdout_excerpt": last_out[-400:], "file_hashes": cur_snap,
    }
    ledger["measurements"].append(entry)
    save_ledger(lp, ledger)
    surf = compute_surface_and_boundaries(ledger, cur_snap)
    if surf["unapproved_boundaries"]:
        print("WARNING (BOUNDARY): unapproved crossing: " + ", ".join(surf["unapproved_boundaries"]) + ". Revert or log record-decision.", file=sys.stderr)
    print(json.dumps({k: v for k, v in entry.items() if k != "file_hashes"}, indent=2))
    return 0

def cmd_record_check(a: argparse.Namespace) -> int:
    lp = Path(a.ledger).resolve()
    ledger = load_ledger(lp)
    enforce_lock(ledger)
    ok, reason = analyze_cmd(a.cmd)
    if not ok:
        return die(f"error: --cmd rejected: {reason}")
    cwd = str(Path(a.cwd).resolve()) if a.cwd else ledger.get("workdir")
    t0 = time.perf_counter()
    try:
        res = run_sub(a.cmd, cwd, a.timeout, shell=True)
    except subprocess.TimeoutExpired:
        return die(f"FAIL: check '{a.label}' exceeded {a.timeout}s", 1)
    dt_ms = (time.perf_counter() - t0) * 1000.0
    combined = (res.stdout.strip() + "\n" + res.stderr.strip()).strip()
    invalid = ""
    passed = (res.returncode == 0) if a.expect == "exit_zero" else (res.returncode != 0)

    if a.expect == "exit_nonzero" and passed:
        if res.returncode in (126, 127) or any(pat in res.stderr for pat in CRASH_PATTERNS):
            passed, invalid = False, f"INVALID_CHECK: checker crashed (exit {res.returncode}) rather than killing a mutant"
        elif a.control_cmd:
            cr = run_sub(a.control_cmd, cwd, a.timeout, shell=True)
            if cr.returncode != 0:
                passed, invalid = False, f"INVALID_CHECK: --control-cmd failed (exit {cr.returncode})"
        else:
            uses_ctrl = "DL_CONTROL" in a.cmd or any(
                (Path(cwd) / tok).is_file() and (Path(cwd) / tok).suffix in (".py", ".sh")
                and (Path(cwd) / tok).stat().st_size < 200_000
                and "DL_CONTROL" in (Path(cwd) / tok).read_text(encoding="utf-8", errors="ignore")
                for tok in (a.cmd.split() if cwd else [])
            )
            if uses_ctrl:
                cr = run_sub(a.cmd, cwd, a.timeout, shell=True, env=dict(os.environ, DL_CONTROL="1"))
                if cr.returncode != 0:
                    passed, invalid = False, f"INVALID_CHECK: DL_CONTROL=1 control failed (exit {cr.returncode})"
    if passed and a.cases is not None and not re.search(rf"(?<!\d){a.cases}(?!\d)", combined):
        passed, invalid = False, f"expected --cases {a.cases} in output"

    proof = a.proof or {"exhaustive": "L2", "census": "L2", "formal": "L3", "counterexample": "REFUTED"}.get(a.kind, "L1")
    entry = {
        "timestamp": utc_now(), "measurement_idx": len(ledger.get("measurements", [])) - 1,
        "kind": a.kind, "label": a.label, "cmd": a.cmd, "cwd": cwd, "expect": a.expect,
        "actual_returncode": res.returncode, "passed": passed, "invalid_reason": invalid,
        "proof": proof, "cases": a.cases, "model_gap": a.model_gap, "elapsed_ms": round(dt_ms, 2),
        "note": a.note, "stdout_excerpt": res.stdout.strip()[-400:], "stderr_excerpt": res.stderr.strip()[-300:],
    }
    ledger["checks"].append(entry)
    save_ledger(lp, ledger)
    print(json.dumps(entry, indent=2))
    if not passed:
        return die(f"FAIL: anti-cheat check '{a.label}' failed: {invalid or f'expected {a.expect}, got exit {res.returncode}'}", 1)
    return 0

def cmd_record_decision(a: argparse.Namespace) -> int:
    lp = Path(a.ledger).resolve()
    ledger = load_ledger(lp)
    enforce_lock(ledger)
    if a.status in ("approved", "denied") and not a.quote.strip():
        return die(f"error: --quote is required when --status is {a.status}")
    entry = {
        "timestamp": utc_now(), "boundary": a.boundary, "option": a.option,
        "measured_impact": a.measured_impact, "status": a.status, "quote": a.quote,
    }
    ledger.setdefault("decisions", []).append(entry)
    if a.status == "approved" and a.boundary not in ledger.get("allowed_boundaries", []):
        ledger.setdefault("allowed_boundaries", []).append(a.boundary)
    save_ledger(lp, ledger)
    print(json.dumps(entry, indent=2))
    return 0

def cmd_record_wall(a: argparse.Namespace) -> int:
    lp = Path(a.ledger).resolve()
    ledger = load_ledger(lp)
    enforce_lock(ledger)
    base, bp = get_baseline(ledger), best_measurement(ledger)
    if base is None or bp is None:
        return die("FAIL: cannot record a wall before Rung 0 baseline is measured.", 1)
    _, best = bp
    pos_rungs = sorted({int(m["rung"]) for m in ledger.get("measurements", []) if m.get("oracle_passed", True) and m["rung"] >= 1})

    if a.kind == "exhausted_ladder" and (len(pos_rungs) < 3 or not any(r >= 3 for r in pos_rungs)):
        return die(f"FAIL (no-early-surrender): exhausted_ladder requires >=3 positive rungs incl. >=1 structural (>=3). Found: {pos_rungs}.", 1)
    if a.kind in ("lower_bound", "external_boundary", "needs_owner") and len(pos_rungs) < 2:
        return die(f"FAIL (no-early-surrender): {a.kind} requires >=2 positive rungs. Found: {pos_rungs}.", 1)
    if a.kind == "needs_owner" and not any(d.get("status") == "pending_owner" for d in ledger.get("decisions", [])):
        return die("FAIL: needs_owner wall requires >=1 pending_owner decision logged via record-decision.", 1)
    if a.kind == "lower_bound":
        if a.floor is None:
            return die("FAIL (G8): lower_bound wall requires --floor <number>.", 1)
        if is_target_met(ledger, a.floor, base["value"]):
            return die(f"FAIL (G8): claimed floor {a.floor} already meets the target.", 1)
        d = ledger["metric"]["direction"]
        if (d == "lower" and best["value"] < a.floor - 1e-9) or (d == "higher" and best["value"] > a.floor + 1e-9):
            return die(f"FAIL (G8): valid measurement {best['value']} already beats claimed floor {a.floor}.", 1)

    combined, actual_rc = "", 0
    if a.evidence_cmd:
        ok, reason = analyze_cmd(a.evidence_cmd)
        if not ok:
            return die(f"FAIL (G4): --evidence-cmd rejected: {reason}", 1)
        cwd = str(Path(a.cwd).resolve()) if a.cwd else ledger.get("workdir")
        t0 = time.perf_counter()
        res = run_sub(a.evidence_cmd, cwd, a.timeout, shell=True)
        dt1, actual_rc = time.perf_counter() - t0, res.returncode
        combined = (res.stdout.strip() + "\n" + res.stderr.strip()).strip()
        if not ((res.returncode == 0) if a.expect == "exit_zero" else (res.returncode != 0)):
            return die(f"FAIL: wall evidence expected {a.expect}, got exit {res.returncode}:\n{combined[-500:]}", 1)
        if a.kind in ("lower_bound", "external_boundary") and not re.search(r"\d", combined):
            return die(f"FAIL: {a.kind} evidence must output a concrete measured number.", 1)
        if a.kind == "counterexample" and not combined:
            return die("FAIL: counterexample evidence produced no witness output.", 1)
        if dt1 <= 15.0:
            r2 = run_sub(a.evidence_cmd, cwd, a.timeout, shell=True)
            out2 = (r2.stdout.strip() + "\n" + r2.stderr.strip()).strip()
            if r2.returncode != res.returncode or (a.kind == "lower_bound" and re.findall(r"[-+]?\d+(?:\.\d+)?", combined) != re.findall(r"[-+]?\d+(?:\.\d+)?", out2)):
                return die("FAIL (G6): wall evidence is not reproducible across two runs.", 1)
    elif a.kind != "needs_owner":
        return die(f"error: --evidence-cmd is required for wall kind '{a.kind}'")

    wall = {
        "timestamp": utc_now(), "measurement_idx": len(ledger.get("measurements", [])) - 1,
        "best_value_at_wall": best["value"], "kind": a.kind, "claim": a.claim, "floor": a.floor,
        "positive_rungs_attempted": pos_rungs, "evidence_cmd": a.evidence_cmd or "",
        "expect": a.expect, "actual_returncode": actual_rc, "evidence_output": combined[-800:], "next_rung": a.next_rung,
    }
    ledger["wall"] = wall
    save_ledger(lp, ledger)
    print(json.dumps(wall, indent=2))
    return 0

def best_proof_level(passing: list[dict[str, Any]]) -> str:
    levels = {c.get("proof", "L1") for c in passing}
    kinds = {c.get("kind") for c in passing}
    if "L3" in levels:
        return "L3"
    if "REFUTED" in levels:
        return "REFUTED"
    return "L2" if ("L2" in levels or ("differential" in kinds and "mutation" in kinds)) else "L1"

def render_packet(
    ledger: dict[str, Any], headline: str, surface: dict[str, Any], proof: str,
    blind_spots: list[str], unverified: list[str], stale_wall: bool,
) -> str:
    m, t, base, bp = ledger["metric"], ledger["target"], get_baseline(ledger), best_measurement(ledger)
    best = bp[1] if bp else None
    tparts = []
    if t.get("target_value") is not None:
        tparts.append(f"{'<=' if m['direction'] == 'lower' else '>='} {t['target_value']} {m['unit']}")
    if t.get("target_factor") is not None:
        tparts.append(f">= {t['target_factor']}x")
    if t.get("target_cut_pct") is not None:
        tparts.append(f">= {t['target_cut_pct']}% cut")
    lines = [
        headline, "",
        f"- **Original ask:** {ledger['ask']}",
        f"- **Delusional target:** {ledger['delusional_target']} (`{m['name']}` {' and '.join(tparts)})",
        f"- **Oracle SHA-256 lock:** OK ({len(ledger['locked_oracles'])} files intact)",
        f"- **Proof level:** `{proof}` (self-verified; no separate judge)",
        f"- **Platform:** `{ledger['platform']}` · Python `{ledger['python']}`",
    ]
    if base and best:
        d = best.get("delta_vs_baseline", {})
        fac = "inf (to 0)" if d.get("improvement_factor_inf") else (f"{d['improvement_factor']}x" if d.get("improvement_factor") is not None else "n/a")
        ask_ok = is_ask_met(ledger, best["value"], base["value"])
        ask_s = "" if ask_ok is None else f" · ask {'MET' if ask_ok else 'NOT MET'}"
        lines += [
            f"- **Baseline (Rung 0):** `{base['value']} {m['unit']}` ({base['label']})",
            f"- **Best Result (Rung {best['rung']}):** `{best['value']} {m['unit']}` ({best['label']}) — factor `{fac}`, cut `{d.get('cut_pct')}%`{ask_s}",
        ]
    if ledger.get("declared_versions"):
        lines.append("- **Declared project versions:** " + "; ".join(ledger["declared_versions"]))

    lines += ["", "## Rung-by-Rung Empirical Ledger", "",
              "| Rung | Label | Value | Delta vs Rung 0 | Oracle | Target Met | Change |",
              "|---:|---|---:|---|---|---|---|"]
    for row in ledger.get("measurements", []):
        chg = (row.get("change") or row.get("hypothesis") or "-").replace("|", "/")
        if not row.get("oracle_passed", True):
            lines.append(f"| {row['rung']} | {row['label']} | FAIL | - | RED | no | {chg} |")
            continue
        d = row.get("delta_vs_baseline", {})
        ds = "baseline" if row["rung"] == 0 else (f"inf ({d.get('cut_pct')}% cut)" if d.get("improvement_factor_inf") else f"{d.get('improvement_factor')}x ({d.get('cut_pct')}% cut)")
        lines.append(f"| {row['rung']} | {row['label']} | {row['value']} {m['unit']} | {ds} | OK | {'YES' if row['target_met'] else 'no'} | {chg} |")

    lines += ["", "## Anti-Cheat and Verification Checks", ""]
    if not ledger.get("checks"):
        lines.append("- *None recorded.*")
    else:
        lines += ["| Kind | Label | Proof | Expected | Exit | Status | Note |", "|---|---|---|---|---:|---|---|"]
        for c in ledger["checks"]:
            note = (c.get("invalid_reason") or c.get("note") or c.get("model_gap") or "-").replace("|", "/")
            lines.append(f"| `{c['kind']}` | {c['label']} | `{c.get('proof', 'L1')}` | `{c['expect']}` | {c['actual_returncode']} | {'PASS' if c['passed'] else 'FAIL'} | {note} |")

    prod, nonprod = surface["prod"], surface["nonprod"]
    lines += [
        "", "## Change Surface", "",
        f"- **Production / source files changed:** {len(prod)}" + (" (" + ", ".join(f"`{r}` ({k}, {dl:+d}L)" for r, k, dl in prod) + ")" if prod else " (none — test/config/doc only)"),
        f"- **Test / config / doc / helper files changed:** {len(nonprod)}" + (" (" + ", ".join(f"`{r}` ({k}, {dl:+d}L)" for r, k, dl in nonprod[:15]) + ")" if nonprod else " (none)"),
    ]
    if surface["unapproved_boundaries"]:
        lines.append("- **UNAPPROVED BOUNDARIES:** " + ", ".join(surface["unapproved_boundaries"]))
    if ledger.get("decisions"):
        lines += ["", "## Owner Decisions", "", "| Boundary | Status | Option | Measured Impact | Quote |", "|---|---|---|---|---|"]
        for dec in ledger["decisions"]:
            lines.append(f"| `{dec['boundary']}` | `{dec['status']}` | {dec['option'].replace('|', '/')} | {dec['measured_impact'].replace('|', '/')} | {(dec.get('quote') or '-').replace('|', '/')} |")
    if unverified:
        lines += ["", "## Not Verified", ""] + [f"- {u}" for u in unverified]
    all_blind = list(blind_spots) + (["Correctness rests on sampled checks (L1), not exhaustive/formal proof."] if proof == "L1" else [])
    if all_blind:
        lines += ["", "## Blind Spots", ""] + [f"- {b}" for b in all_blind]
    wall = ledger.get("wall")
    if wall:
        lines += [
            "", f"## Proven Wall{' (STALE)' if stale_wall else ''}", "",
            f"- **Wall kind:** `{wall['kind']}`", f"- **Claim:** {wall['claim']}",
            f"- **Positive rungs attempted:** `{wall['positive_rungs_attempted']}`",
            f"- **Next rung to break the wall:** {wall['next_rung']}",
        ]
        if wall.get("floor") is not None:
            lines.append(f"- **Proven floor:** `{wall['floor']} {m['unit']}`")
        if wall.get("evidence_cmd"):
            lines += [f"- **Evidence command:** `{wall['evidence_cmd']}`", "", "```text", wall["evidence_output"], "```"]
    wd = Path(ledger.get("workdir", ".")).resolve()
    lines += ["", "## Locked Oracles (SHA-256)", ""] + [f"- `{h[:16]}...` `{rel_or_abs(Path(p), wd)}`" for p, h in ledger.get("locked_oracles", {}).items()]
    return "\n".join(lines) + "\n"

def cmd_verdict(a: argparse.Namespace) -> int:
    ledger = load_ledger(Path(a.ledger))
    enforce_lock(ledger)
    base, bp = get_baseline(ledger), best_measurement(ledger)
    if base is None or bp is None:
        return die("INCOMPLETE: no baseline or valid measurements recorded.", 1)
    best_idx, best = bp
    m, wd = ledger["metric"], Path(ledger.get("workdir", ".")).resolve()
    extra_ign = {Path(a.ledger).resolve().name} | ({Path(a.out).name} if a.out else set())
    cur_snap = walk_workspace(wd, extra_ignore=extra_ign)
    stale_files = detect_stale_files(ledger, best, cur_snap)
    surface = compute_surface_and_boundaries(ledger, cur_snap)

    latest_fresh = {(c["kind"], c["label"]): c for c in ledger.get("checks", []) if c.get("measurement_idx", -1) >= best_idx}
    fresh_fail = [c for c in latest_fresh.values() if not c.get("passed")]
    fresh_pass = [c for c in latest_fresh.values() if c.get("passed")]
    proof = best_proof_level(fresh_pass)

    met = is_target_met(ledger, best["value"], base["value"])
    ask_ok = is_ask_met(ledger, best["value"], base["value"])
    ask_tag = "" if ask_ok is None else f" (ask {'MET' if ask_ok else 'NOT MET'})"
    wall = ledger.get("wall")
    stale_wall = bool(wall and wall.get("measurement_idx", -1) < best_idx and best["value"] != wall.get("best_value_at_wall"))
    valid_wall = wall if (wall and not stale_wall) else None
    d = best.get("delta_vs_baseline", {})
    dtxt = "inf" if d.get("improvement_factor_inf") else (f"{d['improvement_factor']}x, {d['cut_pct']}% cut" if d.get("improvement_factor") is not None else "n/a")

    # Failure-first precedence: failures outrank HIT, PARTIAL, BUDGET
    if stale_files:
        status, rc, hl = "STALE_MEASUREMENT", 1, f"STALE_MEASUREMENT: files changed after best measurement ({', '.join(stale_files[:5])}); re-run measure."
    elif surface["unapproved_boundaries"]:
        status, rc, hl = "BOUNDARY_UNAPPROVED", 1, f"BOUNDARY_UNAPPROVED: {', '.join(surface['unapproved_boundaries'])}. Revert or record owner approval."
    elif fresh_fail:
        status, rc, hl = "CHECK_FAILED", 1, f"CHECK_FAILED: {best['value']} {m['unit']} ({dtxt}); failed fresh check(s): {', '.join(c['label'] for c in fresh_fail)}."
    elif met and not fresh_pass:
        status, rc, hl = "UNVERIFIED_HIT", 1, f"UNVERIFIED_HIT: {best['value']} {m['unit']} ({dtxt}) meets target, but 0 fresh anti-cheat checks passed."
    elif met:
        status, rc, hl = "HIT", 0, f"HIT: {best['value']} {m['unit']} ({dtxt}){ask_tag}; {len(fresh_pass)} check(s) passed, proof {proof}."
    elif valid_wall is not None:
        status, rc, hl = "PARTIAL (HONEST_MISS)", 0, f"PARTIAL (HONEST_MISS): {best['value']} {m['unit']} ({dtxt}){ask_tag}; wall `{valid_wall['kind']}` accepted, proof {proof}."
    elif a.budget_stop:
        status, rc, hl = "PARTIAL (BUDGET)", 0, f"PARTIAL (BUDGET): {best['value']} {m['unit']} ({dtxt}){ask_tag}; budget spent, target NOT disproven."
    else:
        status, rc, hl = "INCOMPLETE", 1, f"INCOMPLETE: {best['value']} {m['unit']} ({dtxt}){ask_tag}; target missed and no valid wall recorded."

    packet = render_packet(ledger, hl, surface, proof, a.blind_spot, a.unverified, stale_wall)
    if a.out:
        out_p = Path(a.out); out_p.parent.mkdir(parents=True, exist_ok=True); out_p.write_text(packet, encoding="utf-8")
    print(packet)
    if rc != 0:
        print(f"FAIL ({status}): {hl}", file=sys.stderr)
    return rc

def cmd_analyze(a: argparse.Namespace) -> int:
    ok, reason = analyze_cmd(a.cmd)
    print(("REAL: " if ok else "TRIVIAL: ") + reason)
    return 0 if ok else 1

def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description="Oracle lock, empirical ledger, boundary/surface guard, and wall gate.")
    sub = p.add_subparsers(dest="sub", required=True)

    p0 = sub.add_parser("init", help="Lock oracles, scan declared versions & baseline surface.")
    p0.add_argument("--ledger", default=DEFAULT_LEDGER); p0.add_argument("--workdir", default=".")
    p0.add_argument("--ask", required=True); p0.add_argument("--delusional-target", required=True)
    p0.add_argument("--metric", required=True); p0.add_argument("--unit", required=True)
    p0.add_argument("--direction", choices=["lower", "higher"], required=True)
    p0.add_argument("--target-value", type=float); p0.add_argument("--target-factor", type=float); p0.add_argument("--target-cut-pct", type=float)
    p0.add_argument("--ask-value", type=float); p0.add_argument("--ask-factor", type=float); p0.add_argument("--ask-cut-pct", type=float)
    p0.add_argument("--unbroken-cmd"); p0.add_argument("--scope", nargs="*")
    p0.add_argument("--allow-boundary", nargs="*", choices=BOUNDARIES); p0.add_argument("--oracle", nargs="+", required=True)
    p0.set_defaults(func=cmd_init)

    p1 = sub.add_parser("verify-lock", help="Verify locked oracle SHA-256 hashes.")
    p1.add_argument("--ledger", default=DEFAULT_LEDGER); p1.set_defaults(func=cmd_verify_lock)

    p2 = sub.add_parser("measure", help="Run unbroken check + pinned metric command and log rung.")
    p2.add_argument("--ledger", default=DEFAULT_LEDGER); p2.add_argument("--rung", type=int, required=True)
    p2.add_argument("--label", required=True)
    p2.add_argument("--mode", choices=["time_ms", "json_value", "last_number", "fail_rate", "pass_rate"])
    p2.add_argument("--cmd"); p2.add_argument("--shell", dest="shell", action="store_true", default=None)
    p2.add_argument("--no-shell", dest="shell", action="store_false"); p2.add_argument("--cwd")
    p2.add_argument("--warmup", type=int); p2.add_argument("--runs", type=int); p2.add_argument("--json-metric")
    p2.add_argument("--timeout", type=int, default=300); p2.add_argument("--hypothesis", default="")
    p2.add_argument("--change", default=""); p2.add_argument("--correctness-fix", default="")
    p2.set_defaults(func=cmd_measure)

    p3 = sub.add_parser("record-check", help="Run and record an independent anti-cheat check.")
    p3.add_argument("--ledger", default=DEFAULT_LEDGER)
    p3.add_argument("--kind", choices=["unseen_holdout", "differential", "mutation", "stress", "regression", "exhaustive", "counterexample", "census", "formal"], required=True)
    p3.add_argument("--label", required=True); p3.add_argument("--cmd", required=True); p3.add_argument("--cwd")
    p3.add_argument("--expect", choices=["exit_zero", "exit_nonzero"], default="exit_zero")
    p3.add_argument("--control-cmd"); p3.add_argument("--proof", choices=["L1", "L2", "L3", "REFUTED"])
    p3.add_argument("--cases", type=int); p3.add_argument("--model-gap", default="")
    p3.add_argument("--timeout", type=int, default=300); p3.add_argument("--note", default="")
    p3.set_defaults(func=cmd_record_check)

    p4 = sub.add_parser("record-decision", help="Record an owner decision (pending_owner / approved / denied).")
    p4.add_argument("--ledger", default=DEFAULT_LEDGER); p4.add_argument("--boundary", choices=BOUNDARIES, required=True)
    p4.add_argument("--option", required=True); p4.add_argument("--measured-impact", required=True)
    p4.add_argument("--status", choices=["pending_owner", "approved", "denied"], default="pending_owner")
    p4.add_argument("--quote", default=""); p4.set_defaults(func=cmd_record_decision)

    p5 = sub.add_parser("record-wall", help="Validate and record a proven wall for an honest miss.")
    p5.add_argument("--ledger", default=DEFAULT_LEDGER)
    p5.add_argument("--kind", choices=["lower_bound", "counterexample", "exhausted_ladder", "external_boundary", "needs_owner"], required=True)
    p5.add_argument("--claim", required=True); p5.add_argument("--evidence-cmd"); p5.add_argument("--floor", type=float)
    p5.add_argument("--cwd"); p5.add_argument("--expect", choices=["exit_zero", "exit_nonzero"], default="exit_zero")
    p5.add_argument("--timeout", type=int, default=300); p5.add_argument("--next-rung", required=True)
    p5.set_defaults(func=cmd_record_wall)

    p6 = sub.add_parser("verdict", help="Verify lock/freshness/boundaries/checks and render Proof Packet.")
    p6.add_argument("--ledger", default=DEFAULT_LEDGER); p6.add_argument("--out"); p6.add_argument("--budget-stop", action="store_true")
    p6.add_argument("--blind-spot", action="append", default=[]); p6.add_argument("--unverified", action="append", default=[])
    p6.set_defaults(func=cmd_verdict)

    p7 = sub.add_parser("analyze", help="Check whether a command can compute real evidence.")
    p7.add_argument("cmd"); p7.set_defaults(func=cmd_analyze)
    return p

if __name__ == "__main__":
    _args = build_parser().parse_args()
    raise SystemExit(_args.func(_args))
