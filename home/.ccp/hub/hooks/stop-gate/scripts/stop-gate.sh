#!/usr/bin/env bash
# stop-gate — combined Stop runner for okf-stop + verify-stop.
# Runs both checks on the same stdin JSON and merges any block reasons into one
# Stop message so an agent never gets double-blocked and misses the second gate.
set -euo pipefail

OKF_SCRIPT="${STOP_GATE_OKF_SCRIPT:-$HOME/.dotfiles/home/.ccp/hub/hooks/okf-stop/scripts/okf-stop.sh}"
VERIFY_SCRIPT="${STOP_GATE_VERIFY_SCRIPT:-$HOME/.dotfiles/home/.ccp/hub/hooks/verify-stop/scripts/verify-stop.sh}"

input=$(cat)
reasons=()

run_check() {
  local label="$1"
  local script="$2"
  [ -x "$script" ] || return 0
  local out decision reason
  out=$(printf '%s' "$input" | bash "$script" 2>/dev/null || true)
  [ -n "$out" ] || return 0
  decision=$(printf '%s' "$out" | jq -r '.decision // ""' 2>/dev/null || echo "")
  reason=$(printf '%s' "$out" | jq -r '.reason // ""' 2>/dev/null || echo "")
  if [ "$decision" = "block" ] && [ -n "$reason" ]; then
    reasons+=("[$label] $reason")
  fi
}

run_check "verify" "$VERIFY_SCRIPT"
run_check "okf" "$OKF_SCRIPT"

if [ "${#reasons[@]}" -eq 0 ]; then
  exit 0
fi

combined=$(printf '%s\n\n' "${reasons[@]}")
combined=${combined%$'\n\n'}
jq -n --arg r "$combined" '{decision: "block", reason: $r}'
