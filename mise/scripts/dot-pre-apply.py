#!/usr/bin/env python3
"""Remove stale hordo source symlinks in ~/.hordo/hub/ no longer matching hordo.toml.

When a hub item is dropped from a hordo source, moved to a different source, or
moved into ~/.dotfiles/home/.hordo/hub/ (managed by mise symlink-each), the old
directory symlink into ~/.hordo/sources/ stays behind and can block `mise dot
apply` or shadow the new source. Unlink it first when:
  1. ~/.hordo/hub/<kind>/<name> is a symlink whose target lies inside ~/.hordo/sources/, and
  2. <kind>/<name> is not listed under [sources.*.installed] in hordo.toml, or its
     symlink target does not lie inside that source's configured path.
"""
import os
import shutil
import tomllib

HOME = os.environ.get("DOTFILES_HOME") or os.path.expanduser("~")
REPO = os.environ.get("DOTFILES_REPO") or os.path.join(HOME, ".dotfiles")


def remove_stale_dotfile_hub_dirs(hub, repo_hub):
    repo_ccp_prefix = os.path.normpath(os.path.join(REPO, "home", ".ccp")) + os.sep
    repo_hordo_prefix = os.path.normpath(os.path.join(REPO, "home", ".hordo")) + os.sep
    prefixes = (repo_ccp_prefix, repo_hordo_prefix)

    for kind in sorted(os.listdir(hub)):
        kind_dir = os.path.join(hub, kind)
        if kind.startswith(".") or not os.path.isdir(kind_dir) or os.path.islink(kind_dir):
            continue
        for name in sorted(os.listdir(kind_dir)):
            if name.startswith("."):
                continue
            item_dir = os.path.join(kind_dir, name)
            if os.path.islink(item_dir) or not os.path.isdir(item_dir):
                continue
            rel = f"{kind}/{name}"
            if os.path.lexists(os.path.join(repo_hub, kind, name)):
                continue
            dead_dotfile_links = 0
            safe_to_remove = True
            for root, dirs, files in os.walk(item_dir, followlinks=False):
                for entry in list(dirs) + files:
                    p = os.path.join(root, entry)
                    if os.path.islink(p):
                        target = os.readlink(p)
                        resolved = target if os.path.isabs(target) else os.path.normpath(os.path.join(root, target))
                        if os.path.exists(p) or not resolved.startswith(prefixes):
                            safe_to_remove = False
                            break
                        dead_dotfile_links += 1
                    elif os.path.isdir(p):
                        continue
                    else:
                        safe_to_remove = False
                        break
                if not safe_to_remove:
                    break
            if safe_to_remove and dead_dotfile_links > 0:
                shutil.rmtree(item_dir)
                print(f"Removed stale dotfile hub dir ~/.hordo/hub/{rel}")


def main():
    hordo_dir = os.path.normpath(os.path.join(HOME, ".hordo"))
    hub = os.path.join(hordo_dir, "hub")
    sources_root = os.path.join(hordo_dir, "sources")
    hordo_toml = os.path.join(REPO, "home", ".hordo", "hordo.toml")
    repo_hub = os.path.join(REPO, "home", ".hordo", "hub")

    if not os.path.isdir(hub) or not os.path.isfile(hordo_toml):
        return

    with open(hordo_toml, "rb") as f:
        sources = tomllib.load(f).get("sources", {})

    expected_source = {}
    for s in sources.values():
        src_path = s.get("path")
        src_dir = os.path.normpath(os.path.join(hordo_dir, src_path)) if src_path else None
        for item in s.get("installed", []):
            expected_source[item] = src_dir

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
            if rel in expected_source:
                want_dir = expected_source[rel]
                if want_dir is None or resolved.startswith(want_dir + os.sep):
                    continue
            os.unlink(path)
            print(f"Removed stale hordo source link ~/.hordo/hub/{rel}")

    remove_stale_dotfile_hub_dirs(hub, repo_hub)


if __name__ == "__main__":
    main()
