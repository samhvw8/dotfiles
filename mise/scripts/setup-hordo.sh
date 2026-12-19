#!/bin/bash

# =============================================================================
# Claude Code profile link (full install, mise bootstrap post-tools hook)
# hordo owns ~/.claude: `hordo use -g <profile>` repoints it, so mise does not
# manage it. This only creates the link when ~/.claude does not exist yet, then
# fetches the skills installed from hordo sources (listed in ~/.hordo/hordo.toml).
# =============================================================================

set -euo pipefail

log_info() {
    echo -e "\033[0;34m[INFO]\033[0m $1"
}

if [[ -e "$HOME/.claude" || -L "$HOME/.claude" ]]; then
    if [[ ! -L "$HOME/.claude" ]]; then
        log_info "$HOME/.claude is an existing directory; left as is. Run 'hordo init' to move it into hordo."
    fi
    exit 0
fi

if ! command -v hordo >/dev/null 2>&1; then
    log_info "hordo not installed, skipping ~/.claude setup"
    exit 0
fi

hordo use -g default
hordo bootstrap
