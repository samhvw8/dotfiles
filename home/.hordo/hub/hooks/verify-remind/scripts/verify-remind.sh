#!/usr/bin/env bash
# verify-remind — PreToolUse hook (Bash)
# Non-blocking reminder before `git commit` or `git push` to verify changes
# through the real interface (E2E, plus property tests where invariants apply).
# Always exits 0.
set -u

input=$(cat)
[ -z "$input" ] && exit 0

command -v jq >/dev/null 2>&1 || exit 0

tool_name=""
cwd=""
cmd=""

{
  IFS= read -r -d '' tool_name || true
  IFS= read -r -d '' cwd || true
  IFS= read -r -d '' cmd || true
} < <(printf '%s' "$input" | jq -j '
  (.tool_name // ""), "\u0000",
  (.cwd // ""), "\u0000",
  (.tool_input.command // .tool_input.CommandLine // ""), "\u0000"
' 2>/dev/null)

case "$tool_name" in
  Bash|bash|run_command) ;;
  *) exit 0 ;;
esac

[ -z "$cmd" ] && exit 0

# Match `git ... commit` or `git ... push` as a command invocation.
git_re='(^|[;&|[:space:]])git([[:space:]]+-[Cc][[:space:]]+[^[:space:]]+|[[:space:]]+--[^[:space:]]+)*[[:space:]]+(commit|push)([[:space:]]|$)'
if ! [[ "$cmd" =~ $git_re ]]; then
  exit 0
fi

# Resolve repo root (prefer explicit `git -C <dir>` if present, else cwd).
target_dir="${cwd:-$PWD}"
git_c_re='git[[:space:]]+-C[[:space:]]+([^[:space:]]+)'
if [[ "$cmd" =~ $git_c_re ]]; then
  cand="${BASH_REMATCH[1]}"
  cand="${cand#\"}" ; cand="${cand%\"}"
  cand="${cand#\'}" ; cand="${cand%\'}"
  case "$cand" in
    /*) target_dir="$cand" ;;
    *)  target_dir="$target_dir/$cand" ;;
  esac
fi

repo_root=""
if [ -d "$target_dir" ]; then
  repo_root=$(git -C "$target_dir" rev-parse --show-toplevel 2>/dev/null || true)
fi

mise_hint=""
if [ -n "$repo_root" ]; then
  for mf in "$repo_root/mise.toml" "$repo_root/.mise.toml"; do
    if [ -f "$mf" ] && grep -qE '^[[:space:]]*(\[tasks\.verify\]|tasks\.verify[[:space:]]*=)' "$mf" 2>/dev/null; then
      mise_hint=" Repo defines: mise run verify."
      break
    fi
  done
fi

msg="Verification reminder before commit/push: confirm changes were proven through the real interface (E2E, plus property tests where invariants apply; boundary data/I/O mocking allowed — static checks and unit tests alone are not proof), or state \`Not tested: <why> — risk: <what could break>\`.${mise_hint}"

jq -cn --arg m "$msg" '{hookSpecificOutput: {hookEventName: "PreToolUse", additionalContext: $m}}'
exit 0
