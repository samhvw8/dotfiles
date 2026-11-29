#!/bin/bash
# okf-docs: a thin wrapper. The logic lives in okf (github:samhvw8/okf, `okf hook session-start`).
# Missing okf: say so on stderr and never block the session.
export OKF_CACHE_DIR="${OKF_CACHE_DIR:-$HOME/.cache/okf}"
export OKF_TEMPLATES="${OKF_TEMPLATES:-$HOME/.ccp/hub/skills/okf/templates}"
okf=$(command -v okf || echo "$HOME/.local/share/mise/shims/okf")
if [ ! -x "$okf" ]; then
  echo "okf-docs: okf is not installed (mise use -g github:samhvw8/okf)" >&2
  exit 0
fi
exec "$okf" hook session-start "$@"
