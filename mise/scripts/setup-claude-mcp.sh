#!/bin/bash

# =============================================================================
# Claude MCP Server Setup
# Runs after tools are installed, on every full `mise bootstrap`
# =============================================================================

set -euo pipefail

log_info() {
    echo -e "\033[0;34m[INFO]\033[0m $1"
}

log_error() {
    echo -e "\033[0;31m[ERROR]\033[0m $1" >&2
}

log_success() {
    echo -e "\033[0;32m[SUCCESS]\033[0m $1"
}

command_exists() {
    command -v "$1" >/dev/null 2>&1
}

setup_claude_mcp() {
    if ! command_exists claude; then
        log_info "Claude CLI not installed, skipping MCP setup"
        return 0
    fi

    # `claude mcp get` looks up one server by exact name; `claude mcp list`
    # would health-check every configured server.

    # Setup grep MCP
    if claude mcp get grep >/dev/null 2>&1; then
        log_info "Claude grep MCP already configured, skipping"
    elif ! claude mcp add -s user --transport http grep https://mcp.grep.app; then
        log_error "Failed to add Claude grep MCP server"
        return 1
    else
        log_success "Claude grep MCP setup completed"
    fi

    # Setup Notion MCP
    if claude mcp get notion >/dev/null 2>&1; then
        log_info "Claude Notion MCP already configured, skipping"
    elif ! claude mcp add -s user --transport http notion https://mcp.notion.com/mcp; then
        log_error "Failed to add Claude Notion MCP server"
        return 1
    else
        log_success "Claude Notion MCP setup completed"
    fi

    # Setup Voxtract MCP
    if claude mcp get voxtract >/dev/null 2>&1; then
        log_info "Claude Voxtract MCP already configured, skipping"
    elif ! claude mcp add -s user --transport http voxtract https://voxtract.app/api/mcp; then
        log_error "Failed to add Claude Voxtract MCP server"
        return 1
    else
        log_success "Claude Voxtract MCP setup completed"
    fi

    # Setup REA MCP (npm:rea-agents, run from its mise shim)
    local rea_bin="$HOME/.local/share/mise/shims/rea-agents"
    local java_home="$HOME/.local/share/mise/installs/java/temurin-21"
    # Ghidra may live under mise/installs/ghidra or ~/.local/share/ghidra; use the newest one
    local ghidra
    ghidra=$(find "$HOME/.local/share/mise/installs/ghidra" "$HOME/.local/share/ghidra" -maxdepth 1 -type d -name 'ghidra_*_PUBLIC' 2>/dev/null | sort -V | tail -1 || true)

    if claude mcp get rea >/dev/null 2>&1; then
        log_info "Claude REA MCP already configured, skipping"
    elif [[ ! -x "$rea_bin" ]]; then
        log_info "rea-agents not installed by mise, skipping REA MCP setup"
    else
        local rea_env=(-e "JAVA_HOME=$java_home")
        [[ -n "$ghidra" ]] && rea_env+=(-e "GHIDRA_INSTALL_DIR=$ghidra")
        if ! claude mcp add rea -s user "${rea_env[@]}" -- "$rea_bin" mcp; then
            log_error "Failed to add Claude REA MCP server"
            return 1
        fi
        log_success "Claude REA MCP setup completed"
    fi

    # Keep REA MCP in sync in omp (~/.omp/agent/mcp.json) and agy (~/.gemini/config/mcp_config.json)
    if [[ -x "$rea_bin" ]] && command -v jq >/dev/null 2>&1; then
        local cfg tmp
        for cfg in "$HOME/.omp/agent/mcp.json" "$HOME/.gemini/config/mcp_config.json"; do
            [[ -f "$cfg" ]] || continue
            tmp=$(mktemp)
            if jq --arg cmd "$rea_bin" --arg jh "$java_home" --arg gh "$ghidra" '
                .mcpServers = (.mcpServers // {}) |
                .mcpServers.rea = (
                    (.mcpServers.rea // {})
                    | .command = $cmd
                    | .args = ["mcp"]
                    | .env = ({"JAVA_HOME": $jh} + (if $gh != "" then {"GHIDRA_INSTALL_DIR": $gh} else {} end))
                )
            ' "$cfg" > "$tmp" && cat "$tmp" > "$cfg" && rm -f "$tmp"; then
                log_info "Updated REA MCP in $cfg"
            else
                rm -f "$tmp"
            fi
        done
    fi

    # Setup iphone-control MCP (github:Derrors/iphone-control, run from its mise shim)
    local iphone_bin="$HOME/.local/share/mise/shims/iphone-control"
    local iphone_args=(mcp --local)
    local iphone_args_json='["mcp","--local"]'
    if [[ "$(uname -s)" == "Darwin" ]]; then
        # launchd starts the daemon without XDG_RUNTIME_DIR, so it binds under ~/.local/share.
        local iphone_sock="$HOME/.local/share/iphone-control/ctl.sock"
        iphone_args=(--socket "$iphone_sock" mcp --local)
        iphone_args_json=$(jq -n --arg sock "$iphone_sock" '["--socket", $sock, "mcp", "--local"]')
    fi

    if claude mcp get iphone >/dev/null 2>&1; then
        log_info "Claude iphone MCP already configured, skipping"
    elif [[ ! -x "$iphone_bin" ]]; then
        log_info "iphone-control not installed by mise, skipping iphone MCP setup"
    elif ! claude mcp add iphone -s user -e IPHONE_CONTROL_LANG=en -- "$iphone_bin" "${iphone_args[@]}"; then
        log_error "Failed to add Claude iphone MCP server"
        return 1
    else
        log_success "Claude iphone MCP setup completed"
    fi

    # Keep iphone MCP in sync in omp (~/.omp/agent/mcp.json) and agy (~/.gemini/config/mcp_config.json)
    if [[ -x "$iphone_bin" ]] && command -v jq >/dev/null 2>&1; then
        local cfg tmp
        for cfg in "$HOME/.omp/agent/mcp.json" "$HOME/.gemini/config/mcp_config.json"; do
            [[ -f "$cfg" ]] || continue
            tmp=$(mktemp)
            if jq --arg cmd "$iphone_bin" --argjson args "$iphone_args_json" '
                (has("$schema")) as $is_omp |
                .mcpServers = (.mcpServers // {}) |
                .mcpServers.iphone = (
                    (.mcpServers.iphone // {})
                    | (if $is_omp then .type = "stdio" else . end)
                    | .command = $cmd
                    | .args = $args
                    | .env = ((.env // {}) + {"IPHONE_CONTROL_LANG": "en"})
                )
            ' "$cfg" > "$tmp" && cat "$tmp" > "$cfg" && rm -f "$tmp"; then
                log_info "Updated iphone MCP in $cfg"
            else
                rm -f "$tmp"
            fi
        done
    fi

    # Setup Panograph MCP (github:samhvw8/panograph, run from its mise shim)
    # Run from $HOME so a repo-local .mcp.json does not mask user-scope registration.
    local pano_bin="$HOME/.local/share/mise/shims/pano"
    if (cd "$HOME" && claude mcp get codegraph >/dev/null 2>&1); then
        (cd "$HOME" && claude mcp remove -s user codegraph >/dev/null 2>&1) || true
        log_info "Removed legacy Claude codegraph MCP server"
    fi
    if (cd "$HOME" && claude mcp get panograph >/dev/null 2>&1); then
        log_info "Claude panograph MCP already configured, skipping"
    elif [[ ! -x "$pano_bin" ]]; then
        log_info "pano not installed by mise, skipping panograph MCP setup"
    elif ! (cd "$HOME" && claude mcp add panograph -s user -- "$pano_bin" mcp); then
        log_error "Failed to add Claude panograph MCP server"
        return 1
    else
        log_success "Claude panograph MCP setup completed"
    fi

    # Keep panograph MCP in sync (and prune legacy codegraph) in omp, agy, pi, and hordo profile mcp.json
    if [[ -x "$pano_bin" ]] && command -v jq >/dev/null 2>&1; then
        local cfg tmp
        for cfg in "$HOME/.omp/agent/mcp.json" "$HOME/.gemini/config/mcp_config.json" "$HOME/.pi/agent/mcp.json" "$HOME/.hordo/profiles/default/mcp.json"; do
            [[ -f "$cfg" ]] || continue
            tmp=$(mktemp)
            if jq --arg cmd "$pano_bin" '
                (has("$schema") or (.mcpServers | to_entries | any(.value.type == "stdio"))) as $needs_type |
                .mcpServers = ((.mcpServers // {}) | del(.codegraph)) |
                .mcpServers.panograph = (
                    (.mcpServers.panograph // {})
                    | (if $needs_type then .type = "stdio" else . end)
                    | .command = $cmd
                    | .args = ["mcp"]
                )
            ' "$cfg" > "$tmp" && cat "$tmp" > "$cfg" && rm -f "$tmp"; then
                log_info "Updated panograph MCP in $cfg"
            else
                rm -f "$tmp"
            fi
        done
    fi

    # Concat MCP is not registered by default: it starts one process per session.
    # Add it per project when a task needs it (see the Tools table in CLAUDE.md).
}

setup_claude_mcp
