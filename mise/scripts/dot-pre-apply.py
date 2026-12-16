#!/usr/bin/env python3
"""Remove stale ccp source symlinks in ~/.ccp/hub/ that dotfiles now owns.

When a hub item moves from a ccp source (directory symlink into ~/.ccp/sources/)
into ~/.dotfiles/home/.ccp/hub/ (managed by mise symlink-each), `mise dot apply`
refuses to replace the existing directory symlink. Unlink it first when:
  1. ~/.ccp/hub/<kind>/<name> is a symlink whose target lies inside ~/.ccp/sources/,
  2. <kind>/<name> is no longer listed under [sources.*.installed] in ccp.toml, and
  3. ~/.dotfiles/home/.ccp/hub/<kind>/<name> exists in this repository.
"""
import os
import tomllib

HOME = os.environ.get("DOTFILES_HOME") or os.path.expanduser("~")
REPO = os.environ.get("DOTFILES_REPO") or os.path.join(HOME, ".dotfiles")


def main():
    hub = os.path.join(HOME, ".ccp", "hub")
    sources_root = os.path.normpath(os.path.join(HOME, ".ccp", "sources"))
    repo_hub = os.path.join(REPO, "home", ".ccp", "hub")
    ccp_toml = os.path.join(REPO, "home", ".ccp", "ccp.toml")

    if not os.path.isdir(hub) or not os.path.isdir(repo_hub) or not os.path.isfile(ccp_toml):
        return

    with open(ccp_toml, "rb") as f:
        sources = tomllib.load(f).get("sources", {})
    installed = {item for s in sources.values() for item in s.get("installed", [])}

    for kind in sorted(os.listdir(hub)):
        kind_dir = os.path.join(hub, kind)
        if kind.startswith(".") or not os.path.isdir(kind_dir) or os.path.islink(kind_dir):
            continue
        for name in sorted(os.listdir(kind_dir)):
            if name.startswith("."):
                continue
            path = os.path.join(kind_dir, name)
            if not os.path.islink(path):
                continue
            target = os.readlink(path)
            resolved = os.path.normpath(os.path.join(kind_dir, target))
            if not resolved.startswith(sources_root + os.sep):
                continue
            rel = f"{kind}/{name}"
            if rel in installed:
                continue
            if not os.path.exists(os.path.join(repo_hub, rel)):
                continue
            os.unlink(path)
            print(f"Removed stale ccp source link ~/.ccp/hub/{rel} (now managed by dotfiles)")


if __name__ == "__main__":
    main()
