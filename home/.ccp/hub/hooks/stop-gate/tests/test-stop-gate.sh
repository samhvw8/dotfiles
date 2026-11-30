#!/usr/bin/env bash
set -euo pipefail

SCRIPT="$(cd "$(dirname "$0")/../scripts" && pwd)/stop-gate.sh"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

PASS=0
FAIL=0
assert_eq() {
  local name="$1" got="$2" want="$3"
  if [ "$got" = "$want" ]; then
    echo "ok   $name"
    PASS=$((PASS + 1))
  else
    echo "FAIL $name: got=[$got] want=[$want]" >&2
    FAIL=$((FAIL + 1))
  fi
}

cat > "$TMP/allow.sh" <<'EOF'
#!/usr/bin/env bash
exit 0
EOF
cat > "$TMP/block-v.sh" <<'EOF'
#!/usr/bin/env bash
echo '{"decision":"block","reason":"Run tests before stopping."}'
EOF
cat > "$TMP/block-o.sh" <<'EOF'
#!/usr/bin/env bash
echo '{"decision":"block","reason":"Update .okf/ docs."}'
EOF
chmod +x "$TMP/allow.sh" "$TMP/block-v.sh" "$TMP/block-o.sh"

# 1. Both allow -> empty output
out=$(STOP_GATE_VERIFY_SCRIPT="$TMP/allow.sh" STOP_GATE_OKF_SCRIPT="$TMP/allow.sh" bash "$SCRIPT" <<< '{}')
assert_eq "1. both allow -> silent" "$out" ""

# 2. Only verify blocks -> single block
out=$(STOP_GATE_VERIFY_SCRIPT="$TMP/block-v.sh" STOP_GATE_OKF_SCRIPT="$TMP/allow.sh" bash "$SCRIPT" <<< '{}')
assert_eq "2a. verify-only decision" "$(printf '%s' "$out" | jq -r .decision)" "block"
assert_eq "2b. verify-only reason" "$(printf '%s' "$out" | jq -r .reason)" "[verify] Run tests before stopping."

# 3. Both block -> combined single block containing both reasons
out=$(STOP_GATE_VERIFY_SCRIPT="$TMP/block-v.sh" STOP_GATE_OKF_SCRIPT="$TMP/block-o.sh" bash "$SCRIPT" <<< '{}')
assert_eq "3a. combined decision" "$(printf '%s' "$out" | jq -r .decision)" "block"
has_both=$(printf '%s' "$out" | jq -r '.reason | (contains("[verify] Run tests") and contains("[okf] Update .okf/"))')
assert_eq "3b. combined contains both reasons" "$has_both" "true"

# 4. Verify hangs, okf blocks -> okf block still arrives, within the limit
cat > "$TMP/hang.sh" <<'EOF'
#!/usr/bin/env bash
sleep 30
EOF
chmod +x "$TMP/hang.sh"
t0=$(date +%s)
out=$(STOP_GATE_TIMEOUT=2 STOP_GATE_VERIFY_SCRIPT="$TMP/hang.sh" STOP_GATE_OKF_SCRIPT="$TMP/block-o.sh" bash "$SCRIPT" <<< '{}' 2>/dev/null)
t1=$(date +%s)
assert_eq "4a. hung verify keeps okf reason" "$(printf '%s' "$out" | jq -r .reason)" "[okf] Update .okf/ docs."
assert_eq "4b. gate ends within the limit" "$([ $((t1 - t0)) -le 4 ] && echo yes || echo no)" "yes"
sleep 0.2
assert_eq "4c. hung check is killed" "$(pgrep -f "$TMP/hang.sh" >/dev/null && echo alive || echo gone)" "gone"
assert_eq "4d. its children are killed" "$(pgrep -f "sleep 30" >/dev/null && echo alive || echo gone)" "gone"

echo "---"
echo "Passed: $PASS, Failed: $FAIL"
[ "$FAIL" -eq 0 ]
