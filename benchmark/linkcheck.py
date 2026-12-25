#!/usr/bin/env python3
"""Check every relative markdown link and #anchor.

    python benchmark/linkcheck.py            # from anywhere; paths are relative to the repo root (this file's parent's parent)

Scans every .md under skills/ and benchmark/, README.md, and examples/*/README.md. For each `[text](target)` (images too) that is not
http(s)/mailto: the target file or folder must exist, and a `#anchor` must match a heading of the target .md by GitHub's slug rules
(lower-case, punctuation dropped, spaces to hyphens, repeated headings suffixed -1, -2, ...). Links inside code fences and `inline code`
are ignored. Prints `file:line: message` per broken link; exit 1 if any, else 0.
"""
import re, sys
from pathlib import Path
from urllib.parse import unquote

REPO = Path(__file__).resolve().parent.parent
LINK = re.compile(r"!?\[(?:[^\]\\]|\\.)*\]\(\s*(<[^>]*>|[^)\s]*)(?:\s+(?:\"[^\"]*\"|'[^']*'))?\s*\)")
FENCE = re.compile(r"^\s*(```|~~~)")
_cache = {}
GENERATED = {"domain-situation.md", "data-abstraction.md", "task-abstraction.md", "colors.md", "shared-encoding.md", "application.md", "encoding"}


def slug(text):
    t = re.sub(r"!?\[([^\]]*)\]\([^)]*\)", r"\1", text)      # [a](b) -> a
    t = re.sub(r"[`*_~]", lambda m: "_" if m.group(0) == "_" else "", t)  # keep underscores, drop other emphasis marks
    t = re.sub(r"<[^>]+>", "", t).strip().lower()
    t = re.sub(r"[^\w\- ]", "", t, flags=re.U)            # drop punctuation; \w keeps letters, digits, _
    return t.replace(" ", "-")


def anchors(path):
    if path in _cache:
        return _cache[path]
    seen, out, fence = {}, set(), False
    for line in path.read_text(errors="replace").splitlines():
        if FENCE.match(line):
            fence = not fence
            continue
        m = None if fence else re.match(r"^ {0,3}#{1,6}\s+(.*?)\s*#*\s*$", line)
        if m:
            s = slug(m.group(1))
            n = seen.get(s, 0)
            seen[s] = n + 1
            out.add(s if n == 0 else f"{s}-{n}")
        for a in re.findall(r'<a\s+(?:name|id)="([^"]+)"', line):
            out.add(a)
    _cache[path] = out
    return out


def files():
    out = sorted(set((REPO / "skills").rglob("*.md")) | set((REPO / "benchmark").rglob("*.md")) | set(REPO.glob("examples/*/README.md")))
    if (REPO / "README.md").exists():
        out.append(REPO / "README.md")
    return [p for p in out if "node_modules" not in p.parts]


def check(path):
    bad, fence = [], False
    for n, line in enumerate(path.read_text(errors="replace").splitlines(), 1):
        if FENCE.match(line):
            fence = not fence
            continue
        if fence:
            continue
        for m in LINK.finditer(re.sub(r"`[^`]*`", "", line)):
            t = m.group(1).strip("<>")
            if not t or re.match(r"^[a-z][a-z0-9+.-]*:", t, re.I):
                continue
            target, _, frag = t.partition("#")
            dest = path if not target else (path.parent / unquote(target)).resolve()
            # a template's links to sibling docs resolve from the written doc, not from the template
            if not dest.exists() and path.name.endswith("-template.md") and target.rstrip("/").split("/")[-1] in GENERATED:
                continue
            if not dest.exists():
                bad.append((n, f"broken link: {t} (no such {'folder' if target.endswith('/') else 'file'}: {target})"))
            elif frag and dest.is_file() and dest.suffix.lower() == ".md" and unquote(frag).lower() not in anchors(dest):
                bad.append((n, f"broken anchor: {t} (no heading '#{frag}' in {dest.relative_to(REPO) if REPO in dest.parents else dest})"))
    return bad


def main():
    total = 0
    fs = files()
    for p in fs:
        for n, msg in check(p):
            total += 1
            print(f"{p.relative_to(REPO)}:{n}: {msg}")
    print(f"{len(fs)} files checked, {total} broken link(s)")
    return 1 if total else 0


if __name__ == "__main__":
    sys.exit(main())
