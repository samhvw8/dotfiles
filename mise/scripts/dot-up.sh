#!/bin/bash

# =============================================================================
# Upgrade mise, mise tools, hordo sources/hub items, okf adapters, and cua-driver,
# then run dot:check. Runs every independent step so one failure does not skip
# the rest, and exits non-zero at the end if any step failed.
# =============================================================================

set -uo pipefail

failed=()

run_step() {
    local label="$1"
    shift
    if ! "$@"; then
        echo "ERROR: $label failed" >&2
        failed+=("$label")
    fi
}

run_step "mise self-update" mise self-update --yes
run_step "mise up" mise up

# Sources first, so hub items read the newest source checkouts. Both are needed:
# sources and GitHub-installed hub items update separately.
if command -v hordo >/dev/null 2>&1; then
    run_step "hordo source update" hordo source update
    run_step "hordo hub update --all" hordo hub update --all
else
    echo "hordo not installed; skipped hordo updates"
fi

# okf owns its opencode, omp and pi adapters: written from the binary, so they match its version.
if command -v okf >/dev/null 2>&1; then
    run_step "okf install" okf install --harness opencode,omp,pi --yes --force
else
    echo "okf not installed; skipped the okf adapters"
fi

# panograph owns its opencode, omp and pi adapters: written from the binary, so they match its version.
if command -v pano >/dev/null 2>&1; then
    run_step "pano install" pano install --harness opencode,omp,pi --no-mcp --yes --force
else
    echo "pano not installed; skipped the panograph adapters"
fi

# harness-ops owns the Herdr desktop mods and Rex Lua plugin: written from the binary, so they match its version.
if command -v harness-ops >/dev/null 2>&1; then
    if [ -d "$HOME/.config/herdr-app" ] || [ -d /Applications/Herdr.app ]; then
        run_step "herdr-mod install" harness-ops herdr-mod install
    fi
    if [ -d "$HOME/.config/rex" ] || [ -d /Applications/Rex.app ]; then
        if command -v rex >/dev/null 2>&1 || [ -x "$HOME/Library/Application Support/com.superlogical.rex/RexServer/Versions/Current/Rex Server.app/Contents/MacOS/rex" ]; then
            run_step "rex-mod install" harness-ops rex-mod install --wire --reload --force
        else
            run_step "rex-mod install" harness-ops rex-mod install --wire --force
        fi
    fi
fi

# cua-driver is a cask, which mise up does not touch, and its hub skill is a copy that must match
# the binary. Only where the app is installed.
if [ -d /Applications/CuaDriver.app ]; then
    run_step "cua-driver update (run: mise run cua:update)" bash "$HOME/.dotfiles/mise/scripts/cua-driver.sh"
fi

run_step "dot:check" python3 "$HOME/.dotfiles/mise/scripts/dot-check.py"

if [ "${#failed[@]}" -gt 0 ]; then
    echo "ERROR: dot:up finished with failed step(s): ${failed[*]}" >&2
    exit 1
fi
