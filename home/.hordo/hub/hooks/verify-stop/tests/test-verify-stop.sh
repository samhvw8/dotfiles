#!/bin/bash
# Tests for verify-stop.sh.
# Run: bash ~/.dotfiles/home/.hordo/hub/hooks/verify-stop/tests/test-verify-stop.sh
set -u
hook="$(cd "$(dirname "$0")/.." && pwd)/scripts/verify-stop.sh"
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
export TMPDIR="$tmp/state"; mkdir -p "$TMPDIR"
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@t GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@t
fail=0
now=$(date +%s)

iso() { if date -u -r 0 >/dev/null 2>&1; then date -u -r "$1" +%Y-%m-%dT%H:%M:%S.000Z; else date -u -d "@$1" +%Y-%m-%dT%H:%M:%S.000Z; fi; }
stamp() { if date -r 0 >/dev/null 2>&1; then date -r "$1" +%Y%m%d%H%M.%S; else date -d "@$1" +%Y%m%d%H%M.%S; fi; }
age() { touch -t "$(stamp "$1")" "$2"; }

mkrepo() {
  mkdir -p "$1/src"
  git -C "$1" init -q
  echo "export const x = 1;" > "$1/src/a.ts"
  echo "export function App() { return <div/>; }" > "$1/src/App.tsx"
  echo "# Readme" > "$1/README.md"
  git -C "$1" add -A
  GIT_COMMITTER_DATE="@$((now-90000)) +0000" git -C "$1" commit -qm init --date="@$((now-90000)) +0000"
}

# Transcript builders.
start() { printf '{"type":"user","timestamp":"%s","message":{"content":"hi"}}\n' "$(iso "$1")"; }
call() { # epoch id name input-json
  printf '{"type":"assistant","timestamp":"%s","message":{"content":[{"type":"tool_use","id":"%s","name":"%s","input":%s}]}}\n' "$(iso "$1")" "$2" "$3" "$4"; }
result() { printf '{"type":"user","timestamp":"%s","message":{"content":[{"type":"tool_result","tool_use_id":"%s","content":"ok"}]}}\n' "$(iso "$1")" "$2"; }
say() { # epoch text
  jq -cn --arg ts "$(iso "$1")" --arg txt "$2" '{"type":"assistant","timestamp":$ts,"message":{"content":[{"type":"text","text":$txt}]}}'; }

run() { # session transcript cwd -> prints hook output
  jq -cn --arg s "$1" --arg t "$2" --arg c "$3" '{session_id:$s, transcript_path:$t, cwd:$c}' | bash "$hook"; }
expect_block() { case $2 in *'"block"'*) echo "ok   $1" ;; *) echo "FAIL $1: expected a block, got: $2"; fail=1 ;; esac; }
expect_pass() { [ -z "$2" ] && echo "ok   $1" || { echo "FAIL $1: expected no block, got: $2"; fail=1; }; }
expect_contains() { case $2 in *"$3"*) echo "ok   $1" ;; *) echo "FAIL $1: expected '$3' in: $2"; fail=1 ;; esac; }

# 1. Read-only / no code changes (only docs changed) -> allow.
r="$tmp/r1"; mkrepo "$r"; t="$tmp/t1.jsonl"
{ start $((now-3600))
  call $((now-1000)) c1 Read "{\"file_path\":\"$r/src/a.ts\"}"; result $((now-999)) c1
  call $((now-900)) c2 Edit "{\"file_path\":\"$r/README.md\"}"; result $((now-899)) c2; } > "$t"
echo "updated" >> "$r/README.md"; age $((now-899)) "$r/README.md"
expect_pass "1. read-only / docs-only change allows stop" "$(run s1 "$t" "$r")"

# 2. Code changed, no test run -> block once, then second stop with same state -> allow.
r="$tmp/r2"; mkrepo "$r"; t="$tmp/t2.jsonl"
{ start $((now-3600))
  call $((now-1000)) c1 Edit "{\"file_path\":\"$r/src/a.ts\"}"; result $((now-998)) c1; } > "$t"
echo "export const x = 2;" > "$r/src/a.ts"; age $((now-999)) "$r/src/a.ts"
expect_block "2a. code changed without test blocks first stop" "$(run s2 "$t" "$r")"
expect_pass  "2b. second stop with same state allows stop" "$(run s2 "$t" "$r")"

# 3. Code changed, real-interface E2E/verify ran after edit -> allow.
r="$tmp/r3"; mkrepo "$r"; t="$tmp/t3.jsonl"
{ start $((now-3600))
  call $((now-1000)) c1 Edit "{\"file_path\":\"$r/src/a.ts\"}"; result $((now-998)) c1
  call $((now-900)) c2 Bash '{"command":"mise run verify"}'; result $((now-895)) c2; } > "$t"
echo "export const x = 3;" > "$r/src/a.ts"; age $((now-999)) "$r/src/a.ts"
expect_pass "3. code changed with E2E verify run after edit allows stop" "$(run s3 "$t" "$r")"

# 4. UI file (.tsx) changed, E2E non-UI run only (no real UI driver) -> block.
r="$tmp/r4"; mkrepo "$r"; t="$tmp/t4.jsonl"
{ start $((now-3600))
  call $((now-1000)) c1 Edit "{\"file_path\":\"$r/src/App.tsx\"}"; result $((now-998)) c1
  call $((now-900)) c2 Bash '{"command":"vitest run e2e"}'; result $((now-895)) c2; } > "$t"
echo "export function App() { return <h1>hi</h1>; }" > "$r/src/App.tsx"; age $((now-999)) "$r/src/App.tsx"
out4=$(run s4 "$t" "$r")
expect_block "4a. UI file without real UI driver blocks stop" "$out4"
expect_contains "4b. block mentions real UI check" "$out4" "UI changed without a real UI check"

# 5. UI file (.tsx) changed, bsk screenshot ran after edit -> allow.
r="$tmp/r5"; mkrepo "$r"; t="$tmp/t5.jsonl"
{ start $((now-3600))
  call $((now-1000)) c1 Edit "{\"file_path\":\"$r/src/App.tsx\"}"; result $((now-998)) c1
  call $((now-900)) c2 Bash '{"command":"bsk screenshot /tmp/out.png"}'; result $((now-895)) c2; } > "$t"
echo "export function App() { return <h1>hi</h1>; }" > "$r/src/App.tsx"; age $((now-999)) "$r/src/App.tsx"
expect_pass "5. UI file with bsk screenshot after edit allows stop" "$(run s5 "$t" "$r")"

# 5b. UI file (.tsx) changed, kagemusha ran after edit -> allow.
r="$tmp/r5b"; mkrepo "$r"; t="$tmp/t5b.jsonl"
{ start $((now-3600))
  call $((now-1000)) c1 Edit "{\"file_path\":\"$r/src/App.tsx\"}"; result $((now-998)) c1
  call $((now-900)) c2 Bash '{"command":"kagemusha profiles --table"}'; result $((now-895)) c2; } > "$t"
echo "export function App() { return <h1>hi</h1>; }" > "$r/src/App.tsx"; age $((now-999)) "$r/src/App.tsx"
expect_pass "5b. UI file with kagemusha after edit allows stop" "$(run s5b "$t" "$r")"

# 5c. UI file (.tsx) changed, legacy playwriter ran after edit -> block.
r="$tmp/r5c"; mkrepo "$r"; t="$tmp/t5c.jsonl"
{ start $((now-3600))
  call $((now-1000)) c1 Edit "{\"file_path\":\"$r/src/App.tsx\"}"; result $((now-998)) c1
  call $((now-900)) c2 Bash '{"command":"playwriter -s 1 -e \"await page.goto('\''http://localhost:3000'\'')\""}'; result $((now-895)) c2; } > "$t"
echo "export function App() { return <h1>hi</h1>; }" > "$r/src/App.tsx"; age $((now-999)) "$r/src/App.tsx"
out5c=$(run s5c "$t" "$r")
expect_block "5c. UI file with legacy playwriter blocks stop" "$out5c"
expect_contains "5d. block hint names bsk preference and kagemusha condition" "$out5c" "prefer bsk; kagemusha only for fresh testing or if bsk is unavailable"

# 6. Code changed, no test, but last assistant reply has `Not tested: ... — risk: ...` -> allow.
r="$tmp/r6"; mkrepo "$r"; t="$tmp/t6.jsonl"
{ start $((now-3600))
  call $((now-1000)) c1 Edit "{\"file_path\":\"$r/src/a.ts\"}"; result $((now-998)) c1
  say $((now-950)) "Done. Not tested: auth gate — risk: login flow"; } > "$t"
echo "export const x = 6;" > "$r/src/a.ts"; age $((now-999)) "$r/src/a.ts"
expect_pass "6. escape hatch in last assistant reply allows stop" "$(run s6 "$t" "$r")"

# 7. Repo with [tasks.verify] in mise.toml -> block message names `mise run verify`.
r="$tmp/r7"; mkrepo "$r"; t="$tmp/t7.jsonl"
cat > "$r/mise.toml" <<'EOF'
[tasks.verify]
run = "vitest run"
EOF
git -C "$r" add mise.toml
GIT_COMMITTER_DATE="@$((now-80000)) +0000" git -C "$r" commit -qm "add mise" --date="@$((now-80000)) +0000"
{ start $((now-3600))
  call $((now-1000)) c1 Edit "{\"file_path\":\"$r/src/a.ts\"}"; result $((now-998)) c1; } > "$t"
echo "export const x = 7;" > "$r/src/a.ts"; age $((now-999)) "$r/src/a.ts"
out7=$(run s7 "$t" "$r")
expect_block "7a. repo with [tasks.verify] blocks stop" "$out7"
expect_contains "7b. block names mise run verify" "$out7" "mise run verify"

# 8. Edit in a subfolder of another repo (cwd is a different repo) -> block naming it.
#    repo_root used to return nothing below a repo root, so this was missed.
a="$tmp/r8a"; b="$tmp/r8b"; mkrepo "$a"; mkrepo "$b"; t="$tmp/t8.jsonl"
{ start $((now-3600))
  call $((now-1000)) c1 Edit "{\"file_path\":\"$b/src/a.ts\"}"; result $((now-998)) c1; } > "$t"
echo "export const x = 8;" > "$b/src/a.ts"; age $((now-999)) "$b/src/a.ts"
out8=$(run s8 "$t" "$a")
expect_block "8a. edit in another repo's subfolder blocks stop" "$out8"
expect_contains "8b. block names that repo" "$out8" "r8b"

# 9. Session started in a subfolder of the repo, Bash edit with no path -> block.
r="$tmp/r9"; mkrepo "$r"; t="$tmp/t9.jsonl"
{ start $((now-3600))
  call $((now-1000)) c1 Bash '{"command":"sed -i.bak s/1/9/ a.ts"}'; result $((now-998)) c1; } > "$t"
echo "export const x = 9;" > "$r/src/a.ts"; age $((now-999)) "$r/src/a.ts"
expect_block "9. cwd in a repo subfolder still maps to the repo" "$(run s9 "$t" "$r/src")"

# 10. Property: static checks and unit-test-only commands never satisfy verification.
idx=0
for cmd in \
  "tsc --noEmit" \
  "eslint ." \
  "ruff check src" \
  "mypy src" \
  "cargo clippy" \
  "cargo build" \
  "vitest run" \
  "pytest tests/unit/test_a.py" \
  "cargo test" \
  "go test ./..."
do
  idx=$((idx + 1))
  r="$tmp/r10_$idx"; mkrepo "$r"; t="$tmp/t10_$idx.jsonl"
  { start $((now-3600))
    call $((now-1000)) c1 Edit "{\"file_path\":\"$r/src/a.ts\"}"; result $((now-998)) c1
    call $((now-900)) c2 Bash "$(jq -cn --arg c "$cmd" '{command:$c}')"; result $((now-895)) c2; } > "$t"
  echo "export const x = $((100 + idx));" > "$r/src/a.ts"; age $((now-999)) "$r/src/a.ts"
  expect_block "10.$idx. static/unit-only ($cmd) blocks stop" "$(run "s10_$idx" "$t" "$r")"
done

# 11. Property: real-interface E2E and property-test commands satisfy code verification.
idx=0
for cmd in \
  "mise run verify" \
  "pytest tests/e2e/test_cli.py" \
  "vitest run tests/property.spec.ts" \
  "pytest tests/test_properties.py" \
  "bombadil terminal test ./bin/app" \
  "schemathesis run http://127.0.0.1:8000/openapi.json" \
  "curl -sf http://127.0.0.1:8000/health" \
  "cua click --app Finder" \
  "phone-harness tap 100 200"
do
  idx=$((idx + 1))
  r="$tmp/r11_$idx"; mkrepo "$r"; t="$tmp/t11_$idx.jsonl"
  { start $((now-3600))
    call $((now-1000)) c1 Edit "{\"file_path\":\"$r/src/a.ts\"}"; result $((now-998)) c1
    call $((now-900)) c2 Bash "$(jq -cn --arg c "$cmd" '{command:$c}')"; result $((now-895)) c2; } > "$t"
  echo "export const x = $((200 + idx));" > "$r/src/a.ts"; age $((now-999)) "$r/src/a.ts"
  expect_pass "11.$idx. E2E/property ($cmd) allows stop" "$(run "s11_$idx" "$t" "$r")"
done

exit $fail
