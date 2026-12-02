#!/bin/bash
# Unit tests for the coworktree-add PreToolUse hook.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
HOOK="$SCRIPT_DIR/scripts/coworktree-add.sh"

TMP_ROOT="$(mktemp -d)"
trap 'rm -rf "$TMP_ROOT"' EXIT
mkdir -p "$TMP_ROOT/bin" "$TMP_ROOT/home" "$TMP_ROOT/nocow"
printf '#!/bin/sh\n' > "$TMP_ROOT/bin/git-coworktree"
chmod +x "$TMP_ROOT/bin/git-coworktree"

# A PATH with only the tools the hook needs, so git-coworktree is absent
# unless the test adds it.
for t in jq bash cat; do ln -s "$(command -v "$t")" "$TMP_ROOT/nocow/$t"; done
WITHOUT="$TMP_ROOT/nocow"
WITH="$TMP_ROOT/bin:$WITHOUT"

PASS=0
FAIL=0

check() { # check <deny|pass> <name> <PATH> <command string> [tool]
  local want="$1" name="$2" out got
  out=$(jq -nc --arg c "$4" --arg t "${5:-Bash}" '{tool_name:$t,tool_input:{command:$c}}' |
    HOME="$TMP_ROOT/home" PATH="$3" "$BASH" "$HOOK")
  got=pass
  if [ "$(printf '%s' "$out" | jq -r '.hookSpecificOutput.permissionDecision // empty' 2>/dev/null)" = deny ]; then
    got=deny
  elif [ -n "$out" ]; then
    got="unexpected output: $out"
  fi
  if [ "$got" = "$want" ]; then
    echo "PASS: $name"; PASS=$((PASS + 1))
  else
    echo "FAIL: $name (want $want, got $got)"; FAIL=$((FAIL + 1))
  fi
}

check deny "plain"                 "$WITH" 'git worktree add ../wt -b x'
check deny "git -C"                "$WITH" 'git -C /repo worktree add /repo/.claude/worktrees/t -b agent/t'
check deny "after &&"              "$WITH" 'cd /repo && git worktree add ../wt'
check deny "after ; and newline"   "$WITH" $'mkdir a; git worktree add a/wt\necho ok'
check deny "second line"           "$WITH" $'echo start\ngit worktree add wt'
check deny "quoted arg before"     "$WITH" 'echo "start" && git worktree add wt'
check deny "in a subshell"         "$WITH" '(git worktree add wt)'

check pass "already coworktree"    "$WITH" 'git coworktree add ../wt -b x'
check pass "worktree list"         "$WITH" 'git worktree list'
check pass "worktree remove"       "$WITH" 'git worktree remove ../wt-add'
check pass "escape hatch"          "$WITH" 'command git worktree add ../wt'
check pass "inside double quotes"  "$WITH" 'git commit -m "docs: use git worktree add"'
check pass "quoted, after ;"       "$WITH" 'git commit -m "x; git worktree add y"'
check pass "inside single quotes"  "$WITH" "echo 'a && git worktree add b'"
check pass "heredoc"               "$WITH" $'cat <<EOF > notes.md\ngit worktree add wt\nEOF'
check pass "grep for the text"     "$WITH" 'rg -n "worktree add" docs'
check pass "other tool"            "$WITH" 'git worktree add wt' Grep
check pass "no git-coworktree"     "$WITHOUT" 'git worktree add ../wt'
check pass "unrelated"             "$WITH" 'ls -la'

echo "passed $PASS, failed $FAIL"
[ "$FAIL" -eq 0 ]
