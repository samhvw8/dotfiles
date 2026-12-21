#!/usr/bin/env bash
# E2E and property tests for verify-remind.sh.
# Run: bash ~/.dotfiles/home/.hordo/hub/hooks/verify-remind/tests/test-verify-remind.sh
set -u

SCRIPT="$(cd "$(dirname "$0")/../scripts" && pwd)/verify-remind.sh"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

PASS=0
FAIL=0

assert_empty() {
  local name="$1" got="$2"
  if [ -z "$got" ]; then
    echo "ok   $name"
    PASS=$((PASS + 1))
  else
    echo "FAIL $name: expected empty, got: $got" >&2
    FAIL=$((FAIL + 1))
  fi
}

assert_contains() {
  local name="$1" got="$2" want="$3"
  case "$got" in
    *"$want"*) echo "ok   $name"; PASS=$((PASS + 1)) ;;
    *) echo "FAIL $name: expected '$want' in: $got" >&2; FAIL=$((FAIL + 1)) ;;
  esac
}

assert_not_contains() {
  local name="$1" got="$2" bad="$3"
  case "$got" in
    *"$bad"*) echo "FAIL $name: did not expect '$bad' in: $got" >&2; FAIL=$((FAIL + 1)) ;;
    *) echo "ok   $name"; PASS=$((PASS + 1)) ;;
  esac
}

run_hook() { # tool_name cwd command
  jq -cn --arg t "$1" --arg c "$2" --arg cmd "$3" \
    '{tool_name:$t, cwd:$c, tool_input:{command:$cmd}}' | bash "$SCRIPT"
}

repo_plain="$TMP/plain"
mkdir -p "$repo_plain" && git -C "$repo_plain" init -q

repo_mise="$TMP/with-mise"
mkdir -p "$repo_mise" && git -C "$repo_mise" init -q
cat > "$repo_mise/mise.toml" <<'EOF'
[tasks.verify]
run = "echo ok"
EOF

# 1. Non-Bash tools stay silent.
for tool in Read Edit Write Grep Glob; do
  assert_empty "1. non-Bash tool ($tool) silent" "$(run_hook "$tool" "$repo_plain" "git commit -m x")"
done

# 2. Property: non-commit/push commands stay silent.
idx=0
for cmd in \
  "git status" \
  "git diff HEAD" \
  "git log -n 5" \
  "git add ." \
  "git branch -a" \
  "git pull --rebase" \
  "git fetch origin" \
  "cargo test --release" \
  "mise run verify"
do
  idx=$((idx + 1))
  assert_empty "2.$idx. non-commit/push ($cmd) silent" "$(run_hook Bash "$repo_plain" "$cmd")"
done

# 3. Property: git commit/push variants emit valid PreToolUse additionalContext.
idx=0
for cmd in \
  "git commit -m 'feat: test'" \
  "git push" \
  "git push origin main" \
  "git add -A && git commit -m 'fix: bug'" \
  "git -C $repo_plain commit --amend --no-edit" \
  "git --no-pager push"
do
  idx=$((idx + 1))
  out=$(run_hook Bash "$repo_plain" "$cmd")
  ev=$(printf '%s' "$out" | jq -r '.hookSpecificOutput.hookEventName // ""' 2>/dev/null)
  ctx=$(printf '%s' "$out" | jq -r '.hookSpecificOutput.additionalContext // ""' 2>/dev/null)
  assert_contains "3.${idx}a. ($cmd) eventName" "$ev" "PreToolUse"
  assert_contains "3.${idx}b. ($cmd) mentions real interface" "$ctx" "real interface"
  assert_not_contains "3.${idx}c. ($cmd) no mise hint in plain repo" "$ctx" "mise run verify"
done

# 4. Repo with [tasks.verify] includes `mise run verify` hint (via cwd and via git -C).
out4a=$(run_hook Bash "$repo_mise" "git commit -m 'feat: x'")
assert_contains "4a. repo with mise verify includes hint" "$out4a" "mise run verify"

out4b=$(run_hook Bash "$repo_plain" "git -C $repo_mise push")
assert_contains "4b. git -C into mise repo includes hint" "$out4b" "mise run verify"

# 5. Malformed or empty stdin never fails (always exits 0, silent).
out5a=$(printf '' | bash "$SCRIPT")
rc5a=$?
assert_empty "5a. empty stdin silent" "$out5a"
out5b=$(printf '{bad json' | bash "$SCRIPT")
rc5b=$?
assert_empty "5b. bad json silent" "$out5b"
if [ "$rc5a" -eq 0 ] && [ "$rc5b" -eq 0 ]; then
  echo "ok   5c. always exits 0"
  PASS=$((PASS + 1))
else
  echo "FAIL 5c. expected exit 0, got $rc5a / $rc5b" >&2
  FAIL=$((FAIL + 1))
fi

echo "---"
echo "Passed: $PASS, Failed: $FAIL"
[ "$FAIL" -eq 0 ]
