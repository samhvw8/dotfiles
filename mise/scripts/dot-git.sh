# Shared git wrapper for dot:* scripts (sourced, not executed directly).
# Clears project-local git identity and GitHub credential overrides (e.g. a
# work directory's mise.toml setting GIT_AUTHOR_*, GIT_COMMITTER_*, GH_TOKEN,
# or prepending a custom gh wrapper to PATH) so ~/.dotfiles always commits and
# syncs with the main account configured in ~/.gitconfig and mise's gh.

unset GIT_AUTHOR_NAME GIT_AUTHOR_EMAIL GIT_COMMITTER_NAME GIT_COMMITTER_EMAIL EMAIL
unset GH_TOKEN GITHUB_TOKEN GH_HOST

dot_git() {
    local -a args=(-C "$DOTFILES_DIR")
    if [ -x "$HOME/.local/share/mise/shims/gh" ]; then
        args+=(
            -c credential.https://github.com.helper=
            -c "credential.https://github.com.helper=!\"$HOME/.local/share/mise/shims/gh\" auth git-credential"
        )
    fi
    (cd "$DOTFILES_DIR" && git "${args[@]}" "$@")
}
