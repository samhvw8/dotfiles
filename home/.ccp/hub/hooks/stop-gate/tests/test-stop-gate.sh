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

echo "---"
echo "Passed: $PASS, Failed: $FAIL"
[ "$FAIL" -eq 0 ]
