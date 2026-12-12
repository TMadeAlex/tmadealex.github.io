#!/usr/bin/env python3
"""Check that the site keeps nothing on a device that is not on its list.

Run it from the top of the repository:

    python3 -I scripts/check-remembers.py

The list is src/data/remembers.ts: every item the site keeps in the browser's storage, by its real name. The
cookie at the bottom left of every page opens a card that shows that list, so the list has to be whole.

What it does:
  1. Reads the names on the list, and the prefix every name starts with.
  2. Walks every .ts and .tsx file in src/ and finds each place the browser's storage or a cookie is touched.
     Only src/lib/look.ts may touch it.
  3. Finds every name written out in the source that starts with the prefix, and fails if one is not on the
     list, or if a name on the list is used nowhere.
  4. Fails if anything sets a cookie, or keeps something outside the browser's simple storage.
  5. Checks that the Spanish list (src/data/es/remembers.ts) has words for every name.

It exits with 1 if something is wrong, otherwise 0. It uses only Python's standard library and never goes online.
"""
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
src = root / "src"
listfile = src / "data" / "remembers.ts"
spanish = src / "data" / "es" / "remembers.ts"

# The only file that may touch the browser's storage, and what it is for.
ALLOWED = {
    "src/lib/look.ts": "the script that runs before the page is drawn, the one place a choice is kept, and what the cookie's card needs",
}
# The record of changes is served at the same address and keeps these itself; this site lists them and never writes them.
BESIDE = {"tmadealex-astrolog", "tmadealex-astrolog:visits"}

text = listfile.read_text(encoding="utf-8")
m = re.search(r'export const prefix = "([^"]+)"', text)
if not m:
    sys.exit("check-remembers: no prefix in src/data/remembers.ts")
prefix = m.group(1)
names = re.findall(r'^\s*key:\s*"([^"]+)"', text, re.M)
if not names:
    sys.exit("check-remembers: no names on the list in src/data/remembers.ts")

failed = 0


def fail(message: str) -> None:
    global failed
    print(f"FAIL  {message}")
    failed += 1


for name in names:
    if not name.startswith(prefix):
        fail(f"{name} is on the list but does not start with {prefix}")
if len(set(names)) != len(names):
    fail("a name is on the list twice")

touches = re.compile(r"\b(localStorage|sessionStorage|indexedDB|caches)\b|document\.cookie|cookieStore")
written = re.compile(r"""["'`](%s[A-Za-z0-9:_-]*)["'`]""" % re.escape(prefix))
used: set[str] = set()

for path in sorted(src.rglob("*.ts*")):
    rel = path.relative_to(root).as_posix()
    if rel in ("src/data/remembers.ts", "src/data/es/remembers.ts"):
        continue
    # Comments talk about storage without touching it: they are left out.
    code = re.sub(r"/\*.*?\*/", "", path.read_text(encoding="utf-8"), flags=re.S)
    code = "\n".join(line for line in code.splitlines() if not line.lstrip().startswith("//"))
    for key in written.findall(code):
        if key == prefix:
            continue
        used.add(key)
        if key not in names:
            fail(f'{rel} names "{key}", which is not on the list.')
    if not touches.search(code):
        continue
    if re.search(r"document\.cookie|cookieStore", code):
        fail(f"{rel} touches cookies. The site sets none.")
    if re.search(r"\b(sessionStorage|indexedDB|caches)\b", code):
        fail(f"{rel} keeps something outside the one storage the list covers.")
    if rel not in ALLOWED:
        fail(f"{rel} touches the browser's storage. Only this may: {', '.join(sorted(ALLOWED))}")
        continue
    print(f"ok    {rel}: {ALLOWED[rel]}")

for name in names:
    if name not in used and name not in BESIDE:
        fail(f"{name} is on the list, but the site keeps nothing under that name.")

es = spanish.read_text(encoding="utf-8") if spanish.exists() else ""
for name in names:
    if f'"{name}"' not in es:
        fail(f"{name} has no Spanish words in src/data/es/remembers.ts")

print(f"\nThe list ({len(names)}): {', '.join(names)}")
print("ok    nothing is kept that is not on the list, one file alone touches the storage, and no cookie is set." if not failed else f"\n{failed} thing(s) to put right.")
sys.exit(1 if failed else 0)
