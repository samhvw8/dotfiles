#!/usr/bin/env bash
# stop-gate — Stop runner for okf-stop (verification is a rule/skill reminder,
# not a blocking Stop hook). Gives okf-stop its own time limit
# (STOP_GATE_TIMEOUT, default 12 s, under the hook's 15 s) so a hung check is
# killed cleanly without hanging the harness.
set -euo pipefail

OKF_SCRIPT="${STOP_GATE_OKF_SCRIPT:-$HOME/.dotfiles/home/.ccp/hub/hooks/okf-stop/scripts/okf-stop.sh}"
LIMIT="${STOP_GATE_TIMEOUT:-12}"

work=$(mktemp -d "${TMPDIR:-/tmp}/stop-gate.XXXXXX")
trap 'rm -rf "$work"' EXIT
cat > "$work/in"
reasons=()

start_check() { # label script
  [ -x "$2" ] || return 0
  # set -m gives the check its own process group, so a timeout kills its children too.
  set -m
  # No pipeline: $! must be the group leader for the kill below.
  bash "$2" < "$work/in" > "$work/$1.out" 2>/dev/null &
  echo $! > "$work/$1.pid"
  set +m
}

start_check okf "$OKF_SCRIPT"

# Wait up to LIMIT seconds in total.
deadline=$(( $(date +%s) + LIMIT ))
for label in okf; do
  [ -f "$work/$label.pid" ] || continue
  pid=$(cat "$work/$label.pid")
  while kill -0 "$pid" 2>/dev/null && [ "$(date +%s)" -lt "$deadline" ]; do sleep 0.1; done
  if kill -0 "$pid" 2>/dev/null; then
    kill -TERM -- "-$pid" 2>/dev/null || kill -TERM "$pid" 2>/dev/null || true
    echo "stop-gate: $label check passed its ${LIMIT}s limit and was stopped" >&2
    : > "$work/$label.out"
  fi
  wait "$pid" 2>/dev/null || true
done

collect() { # label
  local out decision reason
  out=$(cat "$work/$1.out" 2>/dev/null || true)
  [ -n "$out" ] || return 0
  decision=$(printf '%s' "$out" | jq -r '.decision // ""' 2>/dev/null || echo "")
  reason=$(printf '%s' "$out" | jq -r '.reason // ""' 2>/dev/null || echo "")
  if [ "$decision" = "block" ] && [ -n "$reason" ]; then
    reasons+=("[$1] $reason")
  fi
}

collect okf

if [ "${#reasons[@]}" -eq 0 ]; then
  exit 0
fi

combined=$(printf '%s\n\n' "${reasons[@]}")
combined=${combined%$'\n\n'}
jq -n --arg r "$combined" '{decision: "block", reason: $r}'
