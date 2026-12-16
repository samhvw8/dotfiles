#!/bin/bash

# =============================================================================
# Pull the latest main from origin (mise run dot:pull). On main, local commits
# from dot:save are rebased on top and uncommitted edits are stashed around the
# pull; if origin/main was force-pushed, rewritten upstream commits are dropped
# rather than replayed. On any other branch, main is updated without switching
# unless local main has unpushed commits.
# =============================================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DOTFILES_DIR="${DOTFILES_DIR:-$HOME/.dotfiles}"
BRANCH="main"
source "$SCRIPT_DIR/dot-git.sh"

old_origin="$(dot_git rev-parse --verify -q "refs/remotes/origin/$BRANCH" || true)"
dot_git fetch origin "+refs/heads/$BRANCH:refs/remotes/origin/$BRANCH"
new_origin="$(dot_git rev-parse "refs/remotes/origin/$BRANCH")"

current="$(dot_git symbolic-ref --short -q HEAD || true)"
if [ "$current" = "$BRANCH" ]; then
    head_sha="$(dot_git rev-parse HEAD)"
    if [ "$head_sha" = "$new_origin" ]; then
        echo "Current branch $BRANCH is up to date."
    else
        # Pick the upstream base so a force-pushed origin/main drops rewritten
        # upstream commits instead of replaying them:
        # 1. If this fetch saw origin/main rewritten and HEAD is at/ahead/behind
        #    old_origin, rebase from old_origin (works even without reflogs).
        # 2. Otherwise try --fork-point (handles a prior manual `git fetch`).
        # 3. Otherwise fall back to plain rebase onto origin/main.
        rebase_from=""
        if [ -n "$old_origin" ] && ! dot_git merge-base --is-ancestor "$old_origin" "$new_origin" 2>/dev/null; then
            if dot_git merge-base --is-ancestor "$old_origin" HEAD 2>/dev/null \
                || dot_git merge-base --is-ancestor HEAD "$old_origin" 2>/dev/null; then
                rebase_from="$old_origin"
            fi
        fi
        if [ -z "$rebase_from" ]; then
            rebase_from="$(dot_git merge-base --fork-point "refs/remotes/origin/$BRANCH" HEAD 2>/dev/null || true)"
        fi
        if [ -n "$rebase_from" ]; then
            dot_git rebase --autostash --onto "$new_origin" "$rebase_from"
        else
            dot_git rebase --autostash "$new_origin"
        fi
    fi
else
    local_main="$(dot_git rev-parse --verify -q "refs/heads/$BRANCH" || true)"
    if [ -z "$local_main" ] \
        || dot_git merge-base --is-ancestor "$local_main" "$new_origin" 2>/dev/null \
        || { [ -n "$old_origin" ] && dot_git merge-base --is-ancestor "$local_main" "$old_origin" 2>/dev/null; }; then
        dot_git branch -f "$BRANCH" "$new_origin"
        echo "Updated $BRANCH; still on ${current:-a detached HEAD}."
    else
        echo "Refusing to overwrite local $BRANCH: it has commits not on origin/$BRANCH." >&2
        exit 1
    fi
fi
dot_git log --oneline -1 "$BRANCH"
