#!/bin/bash

# =============================================================================
# Keep the pbakaus/impeccable hordo skill in sync when mise installs or upgrades
# `npm:impeccable` (configured via `postinstall` in mise/config.toml).
# =============================================================================

set -euo pipefail

SOURCE="pbakaus/impeccable"
SOURCE_DIR="$HOME/.hordo/sources/pbakaus--impeccable"

if ! command -v hordo >/dev/null 2>&1; then
    echo "[INFO] impeccable postinstall: hordo not installed; skipping $SOURCE update"
    exit 0
fi

if [ ! -d "$SOURCE_DIR/.git" ]; then
    echo "[INFO] impeccable postinstall: $SOURCE not bootstrapped yet; skipping update"
    exit 0
fi

before="$(git -C "$SOURCE_DIR" rev-parse --short HEAD 2>/dev/null || true)"

if ! hordo source update "$SOURCE"; then
    echo "[WARN] impeccable postinstall: hordo source update $SOURCE failed; run it manually later" >&2
    exit 0
fi

after="$(git -C "$SOURCE_DIR" rev-parse --short HEAD 2>/dev/null || true)"
if [ -n "$before" ] && [ -n "$after" ] && [ "$before" != "$after" ]; then
    echo "[INFO] impeccable skill updated ($before -> $after); commit home/.hordo/hordo.lock with: mise run dot:save"
fi
