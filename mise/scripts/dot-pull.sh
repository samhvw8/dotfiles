#!/bin/bash

# =============================================================================
# Pull the latest main from origin (mise run dot:pull). On main, local commits
# from dot:save are rebased on top and uncommitted edits are stashed around the
# pull. On any other branch, main is fast-forwarded without switching to it.
# =============================================================================

set -euo pipefail

DOTFILES_DIR="$HOME/.dotfiles"
BRANCH="main"
source "$DOTFILES_DIR/mise/scripts/dot-git.sh"

current="$(dot_git symbolic-ref --short -q HEAD || true)"
if [ "$current" = "$BRANCH" ]; then
    dot_git pull --rebase --autostash origin "$BRANCH"
else
    # Refuses a non-fast-forward rather than rewriting the local branch.
    dot_git fetch origin "$BRANCH:$BRANCH"
    echo "Updated $BRANCH; still on ${current:-a detached HEAD}."
fi
dot_git log --oneline -1 "$BRANCH"
