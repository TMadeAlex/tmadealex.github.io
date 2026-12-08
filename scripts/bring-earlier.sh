#!/bin/sh
# Bring the earlier versions of the site, and the preview when there is one, into the built site.
#
#   npm run build
#   sh scripts/bring-earlier.sh          # into out/
#
# What it does:
#   1. Reads out/earlier/stops.txt, the list the build wrote from src/data/earlier.ts: the earlier versions
#      that are open. For each name it copies the branch stop/<name> into out/earlier/<name>/. That branch
#      holds the version's pages, already built. Nothing is built again here.
#   2. If scripts/build-preview.sh built a preview in this run, copies it into out/preview/.
#
# A version that is put away (open: false in src/data/earlier.ts) is not on the list, so it is not copied.
# Its branch stays where it is: nothing is deleted.
# If a version on the list has no branch, this stops with exit 1 and names it. Push that branch, then deploy again.
#
# It changes nothing but the out/ folder and never goes online: the branches are already here (the workflow
# fetches every branch; on your own computer they are your local ones).
set -eu
OUT="${1:-out}"
LIST="$OUT/earlier/stops.txt"
[ -f "$LIST" ] || { echo "bring-earlier: there is no $LIST. Build first: npm run build" >&2; exit 1; }

missing=0
while IFS= read -r name || [ -n "$name" ]; do
  case "$name" in "" | *[!a-z0-9-]*) continue ;; esac
  ref=""
  for r in "refs/heads/stop/$name" "refs/remotes/origin/stop/$name"; do
    if git rev-parse -q --verify "$r^{commit}" >/dev/null; then ref="$r"; break; fi
  done
  if [ -z "$ref" ]; then
    echo "MISSING  the branch stop/$name is not here. Push it (git push origin stop/$name), then deploy again." >&2
    missing=1
    continue
  fi
  mkdir -p "$OUT/earlier/$name"
  git archive "$ref" | tar -x -C "$OUT/earlier/$name"
  echo "ok       earlier/$name/  from ${ref#refs/}"
done < "$LIST"
[ "$missing" -eq 0 ] || exit 1

PREVIEW="${PREVIEW_DIR:-${RUNNER_TEMP:-${TMPDIR:-/tmp}}/preview-build}/out"
if [ "${NEXT_PUBLIC_PREVIEW:-}" = "1" ] && [ -f "$PREVIEW/index.html" ]; then
  mkdir -p "$OUT/preview"
  cp -R "$PREVIEW/." "$OUT/preview/"
  echo "ok       preview/"
else
  echo "ok       no preview to bring"
fi
