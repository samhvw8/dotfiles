#!/bin/bash

# =============================================================================
# cua-driver install or upgrade (macOS, `mise run cua:install`; `dot:up` runs it)
# The app comes from the `brew-cask:cuadriver` entry in [bootstrap.packages]:
# mise installs it into /Applications/CuaDriver.app, where `cua-driver mcp`
# expects it (it relaunches itself with `open -a CuaDriver`). Not a [tools]
# entry: that would put the app in a mise folder whose path changes with every
# version. This script upgrades the cask, then does what the cask does not:
# the ~/.local/bin link, telemetry, the hordo hub skill, the MCP server.
# =============================================================================

set -euo pipefail

CASK="brew-cask:cuadriver"
APP_BIN="/Applications/CuaDriver.app/Contents/MacOS/cua-driver"
BIN="$HOME/.local/bin/cua-driver"
HUB_SKILL="$HOME/.dotfiles/home/.hordo/hub/skills/cua-driver"
HUB_LINKS="$HOME/.hordo/hub/skills/cua-driver"

log_info() {
    echo -e "\033[0;34m[INFO]\033[0m $1"
}

if [[ "$(uname -s)" != "Darwin" ]]; then
    log_info "cua-driver setup is macOS-only here; skipping"
    exit 0
fi

# An app installed by hand (the vendor installer) is not yet the cask. mise adopts
# it only when it is identical to the cask's download ([bootstrap.brew] adopt), so
# first move it to the latest release with its own updater, which keeps the macOS
# privacy grants. The env vars stop the updater from editing agent configs and
# shell startup files.
if [[ -x "$APP_BIN" && ! -d /opt/homebrew/Caskroom/cuadriver ]]; then
    log_info "Adopting the hand-installed $("$APP_BIN" --version) as $CASK"
    CUA_DRIVER_NO_CONNECT=1 CUA_DRIVER_NO_TEST=1 CUA_DRIVER_NO_MODIFY_PATH=1 \
        CUA_DRIVER_RS_TELEMETRY_ENABLED=0 "$APP_BIN" update --apply
fi

# apply installs the cask when it is missing; upgrade moves an installed one to
# the cask's current version. Both leave an up-to-date app alone.
mise bootstrap packages apply "$CASK"
mise bootstrap packages upgrade --yes "$CASK"

if [[ ! -x "$APP_BIN" ]]; then
    echo "cua-driver: $APP_BIN is missing after the cask install" >&2
    exit 1
fi

# MCP configs name ~/.local/bin/cua-driver, so keep that path pointing at the app.
mkdir -p "$(dirname "$BIN")"
ln -sfn "$APP_BIN" "$BIN"

"$BIN" telemetry disable >/dev/null
version=$("$BIN" --version | awk '{print $2}')
log_info "cua-driver $version"

# The hordo hub skill is a copy of the release's skill pack, so it goes stale when
# the binary moves on. Replace it with the pack of the installed version. This
# does not use `cua-driver skills update`: that command also writes links into
# agent skill folders, which hordo owns.
hub_version=$(sed -n 's/^ *version: *\([0-9][0-9.]*\).*/\1/p' "$HUB_SKILL/SKILL.md" 2>/dev/null | head -n 1)
if [[ -d "$HOME/.dotfiles/.git" && "$hub_version" != "$version" ]]; then
    log_info "Updating the hordo hub skill: ${hub_version:-none} -> $version"
    tag="cua-driver-rs-v$version"
    pack="$tag-skills.tar.gz"
    tmp=$(mktemp -d)
    trap 'rm -rf "$tmp"' EXIT
    curl -fsSL "https://github.com/trycua/cua/releases/download/$tag/$pack" -o "$tmp/$pack"
    curl -fsSL "https://github.com/trycua/cua/releases/download/$tag/checksums.txt" -o "$tmp/checksums.txt"
    want=$(awk -v f="$pack" '$2 == f {print $1}' "$tmp/checksums.txt")
    got=$(shasum -a 256 "$tmp/$pack" | awk '{print $1}')
    if [[ -z "$want" || "$want" != "$got" ]]; then
        echo "cua-driver: sha256 of $pack is $got, checksums.txt says ${want:-nothing}; hub skill not changed" >&2
        exit 1
    fi
    tar -xzf "$tmp/$pack" -C "$tmp"
    if [[ ! -f "$tmp/$tag-skills/SKILL.md" ]]; then
        echo "cua-driver: $pack has no $tag-skills/SKILL.md; hub skill not changed" >&2
        exit 1
    fi
    rm -rf "$HUB_SKILL"
    mkdir -p "$HUB_SKILL"
    cp -R "$tmp/$tag-skills/." "$HUB_SKILL/"
    # Link the pack into ~/.hordo the way the ~/.hordo entry does (a real folder, one
    # link per file), and drop links to files the new pack no longer has. Not
    # `mise dot apply`: it covers every entry and stops on any unrelated conflict.
    mkdir -p "$HUB_LINKS"
    for link in "$HUB_LINKS"/*; do
        [[ -L "$link" && ! -e "$link" ]] && rm "$link"
    done
    for src in "$HUB_SKILL"/*; do
        ln -sfn "$src" "$HUB_LINKS/$(basename "$src")"
    done
    log_info "Hub skill changed in ~/.dotfiles; commit it with: mise run dot:save"
fi

if command -v claude >/dev/null 2>&1 && ! claude mcp get cua-computer-use >/dev/null 2>&1; then
    claude mcp add-json --scope user cua-computer-use \
        "{\"command\":\"$BIN\",\"args\":[\"mcp\"]}"
    log_info "Registered the cua-computer-use MCP server with Claude Code"
fi

"$BIN" permissions status || true
log_info "If a permission is not granted, run: cua-driver permissions grant"
log_info "Running MCP servers keep the old binary until their session restarts them"
