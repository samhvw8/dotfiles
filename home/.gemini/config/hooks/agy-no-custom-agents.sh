#!/usr/bin/env bash
# Fail-closed agy PreToolUse gate: block define_subagent and any non-built-in invoke_subagent TypeName.
set -euo pipefail

FLAG_FILE="$HOME/.gemini/config/.disable-custom-agents"

# Opt-in gate: allow everything unless disabled locally (or bypassed for one session).
if [ "${AGY_ALLOW_CUSTOM_AGENTS:-0}" = "1" ] || [ ! -f "$FLAG_FILE" ]; then
  echo '{"decision":"allow"}'
  exit 0
fi

deny() {
  local msg="$1"
  if command -v jq >/dev/null 2>&1; then
    jq -n --arg r "$msg" '{decision: "deny", reason: $r}'
  else
    printf '{"decision":"deny","reason":"%s"}\n' "$msg"
  fi
  exit 0
}

command -v jq >/dev/null 2>&1 || deny "agy-no-custom-agents: jq not found"

input=$(cat || true)
[ -n "$input" ] || deny "agy-no-custom-agents: empty hook payload"

tool_name=$(printf '%s' "$input" | jq -er '.toolCall.name // ""' 2>/dev/null) || deny "agy-no-custom-agents: invalid JSON payload"

case "$tool_name" in
  define_subagent)
    deny "Custom subagents are disabled in agy; use built-in invoke_subagent with TypeName self or research."
    ;;
  invoke_subagent)
    type_name=$(printf '%s' "$input" | jq -er '.toolCall.args.TypeName // ""' 2>/dev/null) || deny "agy-no-custom-agents: failed to read TypeName"
    case "$type_name" in
      self|research|image-generator)
        echo '{"decision":"allow"}'
        exit 0
        ;;
      *)
        deny "Custom subagent '$type_name' is disabled in agy; use built-in TypeName self, research, or image-generator."
        ;;
    esac
    ;;
  *)
    echo '{"decision":"allow"}'
    exit 0
    ;;
esac
