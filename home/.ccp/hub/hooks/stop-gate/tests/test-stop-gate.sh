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

# 1. okf allows -> empty output
out=$(STOP_GATE_OKF_SCRIPT="$TMP/allow.sh" bash "$SCRIPT" <<< '{}')
assert_eq "1. okf allows -> silent" "$out" ""

# 2. okf blocks -> single block
out=$(STOP_GATE_OKF_SCRIPT="$TMP/block-o.sh" bash "$SCRIPT" <<< '{}')
assert_eq "2a. okf-only decision" "$(printf '%s' "$out" | jq -r .decision)" "block"
assert_eq "2b. okf-only reason" "$(printf '%s' "$out" | jq -r .reason)" "[okf] Update .okf/ docs."

# 3. verify-stop is not run even if STOP_GATE_VERIFY_SCRIPT is set
out=$(STOP_GATE_VERIFY_SCRIPT="$TMP/block-v.sh" STOP_GATE_OKF_SCRIPT="$TMP/allow.sh" bash "$SCRIPT" <<< '{}')
assert_eq "3. verify-stop ignored -> silent" "$out" ""

# 4. okf hangs -> killed within the limit and silent
cat > "$TMP/hang.sh" <<'EOF'
#!/usr/bin/env bash
sleep 30
EOF
chmod +x "$TMP/hang.sh"
t0=$(date +%s)
out=$(STOP_GATE_TIMEOUT=2 STOP_GATE_OKF_SCRIPT="$TMP/hang.sh" bash "$SCRIPT" <<< '{}' 2>/dev/null)
t1=$(date +%s)
assert_eq "4a. hung okf returns empty" "$out" ""
assert_eq "4b. gate ends within the limit" "$([ $((t1 - t0)) -le 4 ] && echo yes || echo no)" "yes"
sleep 0.2
assert_eq "4c. hung check is killed" "$(pgrep -f "$TMP/hang.sh" >/dev/null && echo alive || echo gone)" "gone"
assert_eq "4d. its children are killed" "$(pgrep -f "sleep 30" >/dev/null && echo alive || echo gone)" "gone"

# 5. no STOP_GATE_OKF_SCRIPT -> runs `okf hook stop` from PATH
mkdir -p "$TMP/bin" "$TMP/home"
cat > "$TMP/bin/okf" <<'EOF'
#!/usr/bin/env bash
[ "$1 $2" = "hook stop" ] || exit 9
cat >/dev/null
echo '{"decision":"block","reason":"from okf hook stop"}'
EOF
chmod +x "$TMP/bin/okf"
out=$(PATH="$TMP/bin:$PATH" bash "$SCRIPT" <<< '{}')
assert_eq "5. default runs okf hook stop" "$(printf '%s' "$out" | jq -r .reason)" "[okf] from okf hook stop"

# 6. no okf anywhere -> silent, exit 0
out=$(HOME="$TMP/home" PATH="/usr/bin:/bin" bash "$SCRIPT" <<< '{}'; echo "rc=$?")
assert_eq "6. no okf -> silent" "$out" "rc=0"

echo "---"
echo "Passed: $PASS, Failed: $FAIL"
[ "$FAIL" -eq 0 ]
