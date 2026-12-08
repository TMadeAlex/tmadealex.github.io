#!/usr/bin/env python3
"""Add one thin strip to the top of every page in a built folder.

An earlier version of the site, and the preview of the next one, are whole sites served from a folder at the
site's own address. The strip says which one a visitor is in and leads back to today, so nobody is lost.

    python3 -I scripts/add-strip.py <folder> "<what this is>"
    python3 -I scripts/add-strip.py out "A preview: not live yet."
    python3 -I scripts/add-strip.py out "An earlier version, kept as it was on 3 December 2026." \
        --more "Every version" "/pantry/#as-it-was"

Options:
    --back LABEL          the words on the link to the site as it is today (default: Back to today)
    --home ADDRESS        where that link leads (default: /). A second language's pages lead to their own, /es/
    --more LABEL ADDRESS  a second link, for example to the list of every version
    --ground COLOUR       the strip's ground (default: STRIP_GROUND if it is set, else #15120f)
    --ink COLOUR          the strip's words (default: STRIP_INK if it is set, else #efe9df)

A site in two languages runs it twice: first on the second language's folder with that language's words, then on
the whole folder. The second run leaves the pages that already have a strip alone.

The strip is plain HTML with its style written on it: no script, and nothing loaded. It is one element with a name
of its own (<version-strip>), placed first in the page's body. The page's own code does not know that name, so it
leaves the strip where it is. A page that already has a strip is left alone, so running this twice is safe.

It uses only Python's standard library and never goes online.
"""
import argparse
import html
import os
import re
import sys
from pathlib import Path

BODY = re.compile(r"<body\b[^>]*>", re.IGNORECASE)


def main():
    ap = argparse.ArgumentParser(add_help=True, description="Add one thin strip to every page in a built folder.")
    ap.add_argument("folder")
    ap.add_argument("says")
    ap.add_argument("--back", default="Back to today")
    ap.add_argument("--home", default="/")
    ap.add_argument("--more", nargs=2, metavar=("LABEL", "ADDRESS"))
    ap.add_argument("--ground", default=os.environ.get("STRIP_GROUND") or "#15120f")
    ap.add_argument("--ink", default=os.environ.get("STRIP_INK") or "#efe9df")
    a = ap.parse_args()

    for colour in (a.ground, a.ink):
        if not re.fullmatch(r"#[0-9a-fA-F]{3,8}", colour):
            sys.exit(f"add-strip: {colour} is not a colour like #15120f")
    root = Path(a.folder)
    if not root.is_dir():
        sys.exit(f"add-strip: there is no {root}/ folder. Build first.")

    link = "color:inherit;font-weight:700;text-decoration:underline;text-underline-offset:0.15em;white-space:nowrap"
    words = html.escape(a.says) + f' <a href="{html.escape(a.home, quote=True)}" style="{link}">{html.escape(a.back)}</a>'
    if a.more:
        words += f' <a href="{html.escape(a.more[1], quote=True)}" style="{link};margin-left:0.75em">{html.escape(a.more[0])}</a>'
    style = (
        "display:block;position:relative;z-index:2147483000;margin:0;padding:0.5rem 1rem;"
        f"background:{a.ground};color:{a.ink};border-bottom:1px solid {a.ink};"
        "font:500 0.875rem/1.45 system-ui,-apple-system,'Segoe UI',sans-serif;text-align:center"
    )
    strip = f'<version-strip role="note" style="{style}">{words}</version-strip>'

    added = had = bare = 0
    for file in sorted(root.rglob("*.html")):
        text = file.read_text(encoding="utf-8")
        if "<version-strip" in text:
            had += 1
            continue
        found = BODY.search(text)
        if not found:
            bare += 1
            continue
        file.write_text(text[: found.end()] + strip + text[found.end():], encoding="utf-8")
        added += 1
    print(f"add-strip: {added} pages given the strip, {had} already had it, {bare} have no body")
    if added + had == 0:
        sys.exit("add-strip: no page was found to give the strip to")


if __name__ == "__main__":
    main()
