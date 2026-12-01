#!/usr/bin/env python3
"""Universal oracle lock, empirical claim ledger, and no-early-surrender gate.

Zero-dependency Python 3 stdlib CLI for the `be-delusional` skill.

Subcommands:
  init          Create a ledger and SHA-256 lock all oracle/spec/test/data files.
  verify-lock   Verify every locked oracle file still matches its initial SHA-256.
  measure       Verify lock, run a verifier command, compute stats, append rung entry.
  record-check  Verify lock, run an anti-cheat check (holdout/mutation/stress/equiv).
  record-wall   Mechanically enforce the no-early-surrender rule and log a wall proof.
  verdict       Verify lock, decide HIT / UNVERIFIED_HIT / HONEST_MISS / INCOMPLETE,
                and render a Markdown Proof Packet.
"""

from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import math
import platform
import re
import shlex
import statistics
import subprocess
import sys
import time
from pathlib import Path
from typing import Any


def utc_now() -> str:
    return dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def percentile(sorted_vals: list[float], p: float) -> float:
    if not sorted_vals:
        raise ValueError("empty sample")
    k = (len(sorted_vals) - 1) * (p / 100.0)
    f = math.floor(k)
    c = math.ceil(k)
    if f == c:
        return sorted_vals[int(k)]
    return sorted_vals[f] * (c - k) + sorted_vals[c] * (k - f)


def load_ledger(path: Path) -> dict[str, Any]:
    if not path.is_file():
        print(f"error: ledger not found: {path}", file=sys.stderr)
        raise SystemExit(2)
    return json.loads(path.read_text(encoding="utf-8"))


def save_ledger(path: Path, data: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")


def check_oracle_lock(ledger: dict[str, Any]) -> tuple[bool, list[tuple[str, str, str]]]:
    mismatches: list[tuple[str, str, str]] = []
    locked = ledger.get("locked_oracles", {})
    for raw_path, expected in locked.items():
        p = Path(raw_path)
        if not p.is_file():
            mismatches.append((raw_path, expected, "MISSING"))
            continue
        actual = sha256_file(p)
        if actual != expected:
            mismatches.append((raw_path, expected, actual))
    return (len(mismatches) == 0), mismatches


def enforce_lock(ledger: dict[str, Any]) -> None:
    ok, mismatches = check_oracle_lock(ledger)
    if not ok:
        print("FAIL: locked oracle file was modified or deleted!", file=sys.stderr)
        for p, exp, act in mismatches:
            print(f"  {p}: expected {exp[:16]} got {act[:16]}", file=sys.stderr)
        raise SystemExit(1)


def get_baseline(ledger: dict[str, Any]) -> dict[str, Any] | None:
    for m in ledger.get("measurements", []):
        if m.get("rung") == 0:
            return m
    return None


def compute_delta(
    direction: str, baseline_val: float | None, value: float
) -> dict[str, float | None]:
    if baseline_val is None:
        return {"improvement_factor": None, "cut_pct": None}
    if direction == "lower":
        if value > 0:
            factor = baseline_val / value
        elif baseline_val > 0 and value == 0:
            factor = float("inf")
        else:
            factor = 1.0
        cut_pct = ((baseline_val - value) / baseline_val * 100.0) if baseline_val != 0 else 0.0
    else:
        if baseline_val > 0:
            factor = value / baseline_val
        elif value > 0 and baseline_val == 0:
            factor = float("inf")
        else:
            factor = 1.0
        cut_pct = ((value - baseline_val) / baseline_val * 100.0) if baseline_val != 0 else 0.0
    return {
        "improvement_factor": None if math.isinf(factor) else round(factor, 4),
        "improvement_factor_inf": math.isinf(factor),
        "cut_pct": round(cut_pct, 4),
    }


def is_target_met(ledger: dict[str, Any], value: float, baseline_val: float | None) -> bool:
    spec = ledger["target"]
    direction = ledger["metric"]["direction"]
    eps = 1e-9

    if spec.get("target_value") is not None:
        tv = float(spec["target_value"])
        if direction == "lower":
            if value > tv + eps:
                return False
        else:
            if value < tv - eps:
                return False

    if spec.get("target_factor") is not None:
        if baseline_val is None:
            return False
        tf = float(spec["target_factor"])
        if direction == "lower":
            factor = (baseline_val / value) if value > 0 else (float("inf") if baseline_val > 0 else 1.0)
        else:
            factor = (value / baseline_val) if baseline_val > 0 else (float("inf") if value > 0 else 1.0)
        if factor + eps < tf:
            return False

    if spec.get("target_cut_pct") is not None:
        if baseline_val is None or baseline_val == 0:
            return False
        tc = float(spec["target_cut_pct"])
        if direction == "lower":
            cut = (baseline_val - value) / baseline_val * 100.0
        else:
            cut = (value - baseline_val) / baseline_val * 100.0
        if cut + eps < tc:
            return False

    return True


def best_measurement(ledger: dict[str, Any]) -> dict[str, Any] | None:
    ms = ledger.get("measurements", [])
    if not ms:
        return None
    direction = ledger["metric"]["direction"]
    if direction == "lower":
        return min(ms, key=lambda m: (m["value"], m["rung"]))
    return max(ms, key=lambda m: (m["value"], -m["rung"]))


def cmd_init(args: argparse.Namespace) -> int:
    if (
        args.target_value is None
        and args.target_factor is None
        and args.target_cut_pct is None
    ):
        print(
            "error: supply at least one of --target-value, --target-factor, or --target-cut-pct",
            file=sys.stderr,
        )
        return 2

    locked: dict[str, str] = {}
    for raw in args.oracle:
        p = Path(raw).resolve()
        if not p.is_file():
            print(f"error: oracle file not found: {p}", file=sys.stderr)
            return 2
        locked[str(p)] = sha256_file(p)

    ledger_path = Path(args.ledger).resolve()
    data: dict[str, Any] = {
        "schema_version": 1,
        "created_at": utc_now(),
        "platform": platform.platform(),
        "python": platform.python_version(),
        "ask": args.ask,
        "delusional_target": args.delusional_target,
        "metric": {
            "name": args.metric,
            "unit": args.unit,
            "direction": args.direction,
        },
        "target": {
            "target_value": args.target_value,
            "target_factor": args.target_factor,
            "target_cut_pct": args.target_cut_pct,
        },
        "locked_oracles": locked,
        "measurements": [],
        "checks": [],
        "wall": None,
    }
    save_ledger(ledger_path, data)
    print(f"Initialized ledger: {ledger_path}")
    print(f"Locked {len(locked)} oracle file(s):")
    for k, v in locked.items():
        print(f"  {v[:16]}  {k}")
    return 0


def cmd_verify_lock(args: argparse.Namespace) -> int:
    ledger = load_ledger(Path(args.ledger))
    enforce_lock(ledger)
    count = len(ledger.get("locked_oracles", {}))
    print(f"OK: all {count} locked oracle file(s) match SHA-256.")
    return 0


def cmd_measure(args: argparse.Namespace) -> int:
    ledger_path = Path(args.ledger).resolve()
    ledger = load_ledger(ledger_path)
    enforce_lock(ledger)

    if args.rung < 0 or args.rung > 5:
        print("error: --rung must be between 0 (baseline) and 5", file=sys.stderr)
        return 2

    baseline = get_baseline(ledger)
    if args.rung > 0 and baseline is None:
        print("error: record Rung 0 (baseline) before recording positive rungs", file=sys.stderr)
        return 2

    if args.mode == "json_value" and not args.json_metric:
        print("error: --json-metric is required when --mode json_value", file=sys.stderr)
        return 2

    default_runs = {"time_ms": 9, "json_value": 1, "fail_rate": 20, "pass_rate": 20}[args.mode]
    default_warmup = 2 if args.mode == "time_ms" else 0
    runs = args.runs if args.runs is not None else default_runs
    warmup = args.warmup if args.warmup is not None else default_warmup
    cwd = str(Path(args.cwd).resolve()) if args.cwd else None
    exec_cmd: Any = args.cmd if args.shell else shlex.split(args.cmd)

    for _ in range(warmup):
        w = subprocess.run(
            exec_cmd, shell=args.shell, cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True
        )
        if args.mode in ("time_ms", "json_value") and w.returncode != 0:
            print(
                f"error: warmup failed (exit {w.returncode}):\n{w.stderr or w.stdout}",
                file=sys.stderr,
            )
            return w.returncode

    samples: list[float] = []
    pass_count = 0
    fail_count = 0
    last_stdout = ""
    last_stderr = ""
    t_total_start = time.perf_counter()

    for _ in range(runs):
        t0 = time.perf_counter()
        res = subprocess.run(
            exec_cmd, shell=args.shell, cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True
        )
        dt_ms = (time.perf_counter() - t0) * 1000.0
        last_stdout = res.stdout.strip()
        last_stderr = res.stderr.strip()

        if args.mode in ("time_ms", "json_value"):
            if res.returncode != 0:
                print(
                    f"error: verifier command failed (exit {res.returncode}):\n{last_stderr or last_stdout}",
                    file=sys.stderr,
                )
                return res.returncode
            if args.mode == "time_ms":
                samples.append(dt_ms)
            else:
                lines = [ln for ln in last_stdout.splitlines() if ln.strip()]
                if not lines:
                    print("error: command produced empty stdout for json_value mode", file=sys.stderr)
                    return 2
                try:
                    payload = json.loads(lines[-1])
                    samples.append(float(payload[args.json_metric]))
                except Exception as exc:
                    print(
                        f"error: failed to parse JSON key '{args.json_metric}' from last line: {lines[-1]!r} ({exc})",
                        file=sys.stderr,
                    )
                    return 2
        else:
            if res.returncode == 0:
                pass_count += 1
            else:
                fail_count += 1
            samples.append(dt_ms)

    elapsed_ms = (time.perf_counter() - t_total_start) * 1000.0

    stats: dict[str, Any]
    if args.mode in ("time_ms", "json_value"):
        s = sorted(samples)
        val = round(statistics.median(s), 4)
        stats = {
            "median": val,
            "p95": round(percentile(s, 95), 4),
            "iqr": round(percentile(s, 75) - percentile(s, 25), 4),
            "min": round(s[0], 4),
            "max": round(s[-1], 4),
            "samples": [round(x, 4) for x in samples[:25]],
        }
    elif args.mode == "fail_rate":
        val = round((fail_count / runs) * 100.0, 4)
        stats = {
            "pass_count": pass_count,
            "fail_count": fail_count,
            "runs": runs,
            "fail_rate_pct": val,
            "median_run_ms": round(statistics.median(samples), 2),
        }
    else:
        val = round((pass_count / runs) * 100.0, 4)
        stats = {
            "pass_count": pass_count,
            "fail_count": fail_count,
            "runs": runs,
            "pass_rate_pct": val,
            "median_run_ms": round(statistics.median(samples), 2),
        }

    baseline_val = baseline["value"] if baseline is not None else (val if args.rung == 0 else None)
    delta = compute_delta(ledger["metric"]["direction"], baseline_val, val)
    met = is_target_met(ledger, val, baseline_val)

    entry = {
        "timestamp": utc_now(),
        "rung": args.rung,
        "label": args.label,
        "mode": args.mode,
        "cmd": args.cmd,
        "cwd": cwd,
        "warmup": warmup,
        "runs": runs,
        "value": val,
        "stats": stats,
        "delta_vs_baseline": delta,
        "target_met": met,
        "hypothesis": args.hypothesis or "",
        "change": args.change or "",
        "elapsed_ms": round(elapsed_ms, 2),
        "stdout_excerpt": last_stdout[-400:],
    }
    ledger["measurements"].append(entry)
    save_ledger(ledger_path, ledger)
    print(json.dumps(entry, indent=2))
    return 0


def cmd_record_check(args: argparse.Namespace) -> int:
    ledger_path = Path(args.ledger).resolve()
    ledger = load_ledger(ledger_path)
    enforce_lock(ledger)

    cwd = str(Path(args.cwd).resolve()) if args.cwd else None
    t0 = time.perf_counter()
    res = subprocess.run(
        args.cmd, shell=True, cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True
    )
    dt_ms = (time.perf_counter() - t0) * 1000.0

    passed = (res.returncode == 0) if args.expect == "exit_zero" else (res.returncode != 0)
    entry = {
        "timestamp": utc_now(),
        "kind": args.kind,
        "label": args.label,
        "cmd": args.cmd,
        "cwd": cwd,
        "expect": args.expect,
        "actual_returncode": res.returncode,
        "passed": passed,
        "elapsed_ms": round(dt_ms, 2),
        "note": args.note or "",
        "stdout_excerpt": res.stdout.strip()[-400:],
        "stderr_excerpt": res.stderr.strip()[-300:],
    }
    ledger["checks"].append(entry)
    save_ledger(ledger_path, ledger)
    print(json.dumps(entry, indent=2))
    if not passed:
        print(
            f"FAIL: anti-cheat check '{args.label}' expected {args.expect}, got exit {res.returncode}",
            file=sys.stderr,
        )
        return 1
    return 0


def cmd_record_wall(args: argparse.Namespace) -> int:
    ledger_path = Path(args.ledger).resolve()
    ledger = load_ledger(ledger_path)
    enforce_lock(ledger)

    baseline = get_baseline(ledger)
    if baseline is None:
        print("FAIL: cannot record a wall before Rung 0 baseline is measured.", file=sys.stderr)
        return 1

    positive_rungs = sorted({int(m["rung"]) for m in ledger.get("measurements", []) if m["rung"] >= 1})
    has_structural = any(r >= 3 for r in positive_rungs)

    # Mechanical no-early-surrender enforcement
    if args.kind == "exhausted_ladder":
        if len(positive_rungs) < 3 or not has_structural:
            print(
                "FAIL (no-early-surrender): exhausted_ladder requires empirical measurements "
                f"across >=3 distinct positive rungs including at least one structural rung (>=3). "
                f"Found positive rungs: {positive_rungs}. Keep climbing.",
                file=sys.stderr,
            )
            return 1
    elif args.kind in ("lower_bound", "external_boundary"):
        if len(positive_rungs) < 2:
            print(
                f"FAIL (no-early-surrender): {args.kind} requires empirical measurements across "
                f">=2 distinct positive rungs before surrendering. Found positive rungs: {positive_rungs}. "
                "Keep climbing.",
                file=sys.stderr,
            )
            return 1

    cwd = str(Path(args.cwd).resolve()) if args.cwd else None
    res = subprocess.run(
        args.evidence_cmd, shell=True, cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True
    )
    ok_exit = (res.returncode == 0) if args.expect == "exit_zero" else (res.returncode != 0)
    combined_out = (res.stdout.strip() + "\n" + res.stderr.strip()).strip()
    if not ok_exit:
        print(
            f"FAIL: wall evidence command expected {args.expect}, got exit {res.returncode}:\n{combined_out}",
            file=sys.stderr,
        )
        return 1

    if args.kind in ("lower_bound", "external_boundary") and not re.search(r"\d", combined_out):
        print(
            f"FAIL: {args.kind} evidence command must output a concrete measured number.",
            file=sys.stderr,
        )
        return 1
    if args.kind == "counterexample" and not combined_out:
        print("FAIL: counterexample evidence command produced no witness output.", file=sys.stderr)
        return 1

    wall = {
        "timestamp": utc_now(),
        "kind": args.kind,
        "claim": args.claim,
        "positive_rungs_attempted": positive_rungs,
        "evidence_cmd": args.evidence_cmd,
        "expect": args.expect,
        "actual_returncode": res.returncode,
        "evidence_output": combined_out[-800:],
        "next_rung": args.next_rung,
    }
    ledger["wall"] = wall
    save_ledger(ledger_path, ledger)
    print(json.dumps(wall, indent=2))
    return 0


def render_proof_packet(ledger: dict[str, Any], status: str, lock_ok: bool) -> str:
    metric = ledger["metric"]
    target = ledger["target"]
    base = get_baseline(ledger)
    best = best_measurement(ledger)

    target_parts = []
    if target.get("target_value") is not None:
        op = "<=" if metric["direction"] == "lower" else ">="
        target_parts.append(f"{op} {target['target_value']} {metric['unit']}")
    if target.get("target_factor") is not None:
        target_parts.append(f">= {target['target_factor']}x")
    if target.get("target_cut_pct") is not None:
        target_parts.append(f">= {target['target_cut_pct']}% reduction")
    target_str = " and ".join(target_parts)

    lines = [
        f"# Proof Packet: {status}",
        "",
        f"- **Original ask:** {ledger['ask']}",
        f"- **Delusional target:** {ledger['delusional_target']} (`{metric['name']}` {target_str})",
        f"- **Oracle SHA-256 lock:** {'OK (' + str(len(ledger['locked_oracles'])) + ' files intact)' if lock_ok else 'FAILED'}",
        f"- **Platform:** `{ledger['platform']}` · Python `{ledger['python']}`",
    ]
    if base and best:
        delta = best.get("delta_vs_baseline", {})
        if delta.get("improvement_factor_inf"):
            factor_s = "inf (to 0)"
        elif delta.get("improvement_factor") is not None:
            factor_s = f"{delta['improvement_factor']}x"
        else:
            factor_s = "n/a"
        cut_s = f"{delta['cut_pct']}%" if delta.get("cut_pct") is not None else "n/a"
        lines.extend([
            f"- **Baseline (Rung 0):** `{base['value']} {metric['unit']}` ({base['label']})",
            f"- **Best Result (Rung {best['rung']}):** `{best['value']} {metric['unit']}` ({best['label']}) — factor `{factor_s}`, reduction `{cut_s}`",
        ])

    lines.extend([
        "",
        "## Rung-by-Rung Empirical Ledger",
        "",
        "| Rung | Label | Value | Delta vs Rung 0 | Target Met | Change |",
        "|---:|---|---:|---|---|---|",
    ])
    for m in ledger.get("measurements", []):
        d = m.get("delta_vs_baseline", {})
        if m["rung"] == 0:
            delta_s = "baseline"
        elif d.get("improvement_factor_inf"):
            delta_s = f"inf ({d.get('cut_pct')}% cut)"
        else:
            delta_s = f"{d.get('improvement_factor')}x ({d.get('cut_pct')}% cut)"
        change_s = (m.get("change") or m.get("hypothesis") or "-").replace("|", "/")
        lines.append(
            f"| {m['rung']} | {m['label']} | {m['value']} {metric['unit']} | {delta_s} | "
            f"{'YES' if m['target_met'] else 'no'} | {change_s} |"
        )

    lines.extend(["", "## Anti-Cheat and Verification Checks", ""])
    checks = ledger.get("checks", [])
    if not checks:
        lines.append("- *None recorded.*")
    else:
        lines.append("| Kind | Label | Expected | Exit | Status | Note |")
        lines.append("|---|---|---|---:|---|---|")
        for c in checks:
            note_s = (c.get("note") or "-").replace("|", "/")
            lines.append(
                f"| `{c['kind']}` | {c['label']} | `{c['expect']}` | {c['actual_returncode']} | "
                f"{'PASS' if c['passed'] else 'FAIL'} | {note_s} |"
            )

    wall = ledger.get("wall")
    if wall:
        lines.extend([
            "",
            "## Proven Wall (Honest Miss)",
            "",
            f"- **Wall kind:** `{wall['kind']}`",
            f"- **Claim:** {wall['claim']}",
            f"- **Positive rungs attempted:** `{wall['positive_rungs_attempted']}`",
            f"- **Evidence command:** `{wall['evidence_cmd']}`",
            f"- **Next rung to break the wall:** {wall['next_rung']}",
            "",
            "```text",
            wall["evidence_output"],
            "```",
        ])

    lines.extend(["", "## Locked Oracles (SHA-256)", ""])
    for p, h in ledger.get("locked_oracles", {}).items():
        lines.append(f"- `{h[:16]}...` `{p}`")

    return "\n".join(lines) + "\n"


def cmd_verdict(args: argparse.Namespace) -> int:
    ledger = load_ledger(Path(args.ledger))
    enforce_lock(ledger)

    base = get_baseline(ledger)
    best = best_measurement(ledger)
    if base is None or best is None:
        print("INCOMPLETE: no baseline or measurements recorded.", file=sys.stderr)
        return 1

    passing_checks = [c for c in ledger.get("checks", []) if c.get("passed")]
    met = is_target_met(ledger, best["value"], base["value"])
    wall = ledger.get("wall")

    if met:
        if args.require_anti_cheat and not passing_checks:
            status = "UNVERIFIED_HIT"
            rc = 1
        else:
            status = "HIT"
            rc = 0
    elif wall is not None:
        status = "HONEST_MISS"
        rc = 0
    else:
        status = "INCOMPLETE"
        rc = 1

    packet = render_proof_packet(ledger, status, lock_ok=True)
    if args.out:
        out_path = Path(args.out)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(packet, encoding="utf-8")
    print(packet)
    if status == "UNVERIFIED_HIT":
        print(
            "FAIL: target met, but zero passing anti-cheat checks recorded. "
            "Run `record-check` on unseen/adversarial/mutated inputs first.",
            file=sys.stderr,
        )
    elif status == "INCOMPLETE":
        print(
            "FAIL: target missed and no proven wall recorded. "
            "Keep climbing the ladder or prove a wall with `record-wall`.",
            file=sys.stderr,
        )
    return rc


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(
        description="Oracle SHA-256 lock, empirical claim ledger, and no-early-surrender gate."
    )
    sub = p.add_subparsers(dest="sub", required=True)

    p_init = sub.add_parser("init", help="Create ledger and SHA-256 lock oracle files.")
    p_init.add_argument("--ledger", required=True, help="Output ledger JSON path.")
    p_init.add_argument("--ask", required=True, help="Original user request.")
    p_init.add_argument("--delusional-target", required=True, help="Escalated delusional target.")
    p_init.add_argument("--metric", required=True, help="Primary metric name.")
    p_init.add_argument("--unit", required=True, help="Metric unit (e.g. ms, pct, crashes, USD/mo).")
    p_init.add_argument("--direction", choices=["lower", "higher"], required=True)
    p_init.add_argument("--target-value", type=float, default=None, help="Absolute target threshold.")
    p_init.add_argument("--target-factor", type=float, default=None, help="Relative factor vs baseline (e.g. 50).")
    p_init.add_argument("--target-cut-pct", type=float, default=None, help="Percent reduction vs baseline (e.g. 95).")
    p_init.add_argument("--oracle", nargs="+", required=True, help="Oracle/spec/test/data files to lock.")
    p_init.set_defaults(func=cmd_init)

    p_vl = sub.add_parser("verify-lock", help="Verify all locked oracle files match SHA-256.")
    p_vl.add_argument("--ledger", required=True)
    p_vl.set_defaults(func=cmd_verify_lock)

    p_m = sub.add_parser("measure", help="Run verifier command and append empirical measurement.")
    p_m.add_argument("--ledger", required=True)
    p_m.add_argument("--rung", type=int, required=True, help="0 for baseline, 1..5 for approach rungs.")
    p_m.add_argument("--label", required=True, help="Short label for this rung attempt.")
    p_m.add_argument("--mode", choices=["time_ms", "json_value", "fail_rate", "pass_rate"], required=True)
    p_m.add_argument("--cmd", required=True, help="Verifier command to execute.")
    p_m.add_argument("--shell", action="store_true", help="Run via /bin/sh (adds shell spawn overhead).")
    p_m.add_argument("--cwd", default=None, help="Optional working directory.")
    p_m.add_argument("--warmup", type=int, default=None, help="Warmup iterations.")
    p_m.add_argument("--runs", type=int, default=None, help="Measured iterations.")
    p_m.add_argument("--json-metric", default=None, help="JSON key when mode is json_value.")
    p_m.add_argument("--hypothesis", default="", help="Why this rung should improve the metric.")
    p_m.add_argument("--change", default="", help="Summary of the change tested.")
    p_m.set_defaults(func=cmd_measure)

    p_chk = sub.add_parser("record-check", help="Run and record an anti-cheat or falsification check.")
    p_chk.add_argument("--ledger", required=True)
    p_chk.add_argument(
        "--kind",
        choices=["unseen_holdout", "mutation", "counterexample", "differential", "regression", "stress"],
        required=True,
    )
    p_chk.add_argument("--label", required=True)
    p_chk.add_argument("--cmd", required=True)
    p_chk.add_argument("--cwd", default=None)
    p_chk.add_argument("--expect", choices=["exit_zero", "exit_nonzero"], default="exit_zero")
    p_chk.add_argument("--note", default="")
    p_chk.set_defaults(func=cmd_record_check)

    p_w = sub.add_parser("record-wall", help="Validate and record a proven wall for an honest miss.")
    p_w.add_argument("--ledger", required=True)
    p_w.add_argument(
        "--kind",
        choices=["lower_bound", "counterexample", "exhausted_ladder", "external_boundary"],
        required=True,
    )
    p_w.add_argument("--claim", required=True, help="Concrete statement of the proven wall.")
    p_w.add_argument("--evidence-cmd", required=True, help="Command whose output proves the wall.")
    p_w.add_argument("--cwd", default=None)
    p_w.add_argument("--expect", choices=["exit_zero", "exit_nonzero"], default="exit_zero")
    p_w.add_argument("--next-rung", required=True, help="What constraint/rung would break this wall.")
    p_w.set_defaults(func=cmd_record_wall)

    p_v = sub.add_parser("verdict", help="Verify lock, compute verdict, and render Proof Packet.")
    p_v.add_argument("--ledger", required=True)
    p_v.add_argument("--out", default=None, help="Optional Markdown file path for Proof Packet.")
    p_v.add_argument("--no-require-anti-cheat", dest="require_anti_cheat", action="store_false")
    p_v.set_defaults(func=cmd_verdict, require_anti_cheat=True)

    return p


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
