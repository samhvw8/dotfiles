#!/bin/bash

# =============================================================================
# Keep the pbakaus/impeccable ccp skill in sync when mise installs or upgrades
# `npm:impeccable` (configured via `postinstall` in mise/config.toml).
# =============================================================================

set -euo pipefail

SOURCE="pbakaus/impeccable"
SOURCE_DIR="$HOME/.ccp/sources/pbakaus--impeccable"

if ! command -v ccp >/dev/null 2>&1; then
    echo "[INFO] impeccable postinstall: ccp not installed; skipping $SOURCE update"
    exit 0
fi

if [ ! -d "$SOURCE_DIR/.git" ]; then
    echo "[INFO] impeccable postinstall: $SOURCE not bootstrapped yet; skipping update"
    exit 0
fi

before="$(git -C "$SOURCE_DIR" rev-parse --short HEAD 2>/dev/null || true)"

if ! ccp source update "$SOURCE"; then
    echo "[WARN] impeccable postinstall: ccp source update $SOURCE failed; run it manually later" >&2
    exit 0
fi

after="$(git -C "$SOURCE_DIR" rev-parse --short HEAD 2>/dev/null || true)"
if [ -n "$before" ] && [ -n "$after" ] && [ "$before" != "$after" ]; then
    echo "[INFO] impeccable skill updated ($before -> $after); commit home/.ccp/ccp.lock with: mise run dot:save"
fi
