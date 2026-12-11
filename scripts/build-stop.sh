#!/bin/sh
# Keep one version of the site as it was.
#
# It builds the site once, from one commit, for the folder /earlier/<name>/, gives every page one thin strip
# ("An earlier version, kept as it was on <day>. Back to today"), checks every link, and commits the built pages
# to a branch of their own, stop/<name>. The deploy copies that branch into the live site; it never builds it again.
#
#   sh scripts/build-stop.sh <name> <commit> "<day, as words>"
#   sh scripts/build-stop.sh as-it-opened 6d0f97d "3 December 2026"
#
# Then add the version to src/data/earlier.ts, and hand the owner one line: git push origin stop/<name>
#
# Rules it keeps:
#   - A stop is never built over. A name that already has a branch is refused: choose a new name.
#   - A stop that fails a check is not committed.
#   - It never pushes, and it deletes nothing. Its two throwaway folders are left where they are.
#
# Settings (all optional):
#   STOP_WORK      where the throwaway folders go (default: beside this repository, in <its name>-stops)
#   STOP_INSTALL   how packages are installed (default: npm ci)
#   STOP_SAYS      the strip's words (default: An earlier version, kept as it was on <day>.)
#   STOP_MORE      a second link on the strip, written "Label|/address" (for example the list of every version)
#   STOP_FIX       more perl substitutions for an old commit's source, ending in ";" (see step 2)
#   STOP_TRAILERS  lines for the end of the commit message (an AI helper's two attribution lines)
#   STRIP_GROUND, STRIP_INK   the strip's two colours, when the home has its own
# A site in two languages also sets, for the pages of its second language:
#   STRIP_TWIN       that language's folder (es)
#   STOP_SAYS_TWIN   the strip's words in it
#   STRIP_BACK_TWIN  "Back to today" in it
#   STOP_MORE_TWIN   the second link in it, written "Label|/address"
set -eu
HERE="$(cd "$(dirname "$0")" && pwd)"
TOP="$(git -C "$HERE" rev-parse --show-toplevel)"
NAME="${1:-}"; REF="${2:-}"; DAY="${3:-}"
if [ -z "$NAME" ] || [ -z "$REF" ] || [ -z "$DAY" ]; then
  echo 'usage: sh scripts/build-stop.sh <name> <commit> "<day, as words>"' >&2; exit 2
fi
case "$NAME" in *[!a-z0-9-]* | -* | "") echo "build-stop: a name is small letters, digits and hyphens: $NAME" >&2; exit 2 ;; esac
stop() { echo "STOP  $1" >&2; exit 1; }

COMMIT="$(git -C "$TOP" rev-parse -q --verify "$REF^{commit}")" || stop "$REF is not a commit here."
for r in "refs/heads/stop/$NAME" "refs/remotes/origin/stop/$NAME"; do
  if git -C "$TOP" rev-parse -q --verify "$r" >/dev/null; then stop "stop/$NAME is already kept. A stop is never built over: choose a new name."; fi
done

WORK="${STOP_WORK:-$(dirname "$TOP")/$(basename "$TOP")-stops}"
BUILD="$WORK/build-$NAME"; STAGE="$WORK/stage-$NAME"; KEPT="$WORK/kept-$NAME"
BASE="/earlier/$NAME"
INSTALL="${STOP_INSTALL:-npm ci}"
SAYS="${STOP_SAYS:-An earlier version, kept as it was on $DAY.}"
mkdir -p "$WORK"
for d in "$BUILD" "$STAGE" "$KEPT"; do [ ! -e "$d" ] || stop "$d is already there from an earlier try. Move it aside, or set STOP_WORK to another folder."; done

echo "1. The commit, in a folder of its own: $BUILD"
git -C "$TOP" worktree add -q --detach "$BUILD" "$COMMIT"

echo "2. The folder it will be served from: $BASE"
if grep -q "NEXT_PUBLIC_BASE_PATH" "$BUILD/next.config.ts"; then
  echo "   this version reads its folder from the build's own setting"
else
  # An older version was written for the root of the address only. In this throwaway copy, and nowhere else,
  # its base path is set and each address that starts at the root is given the folder.
  grep -q 'basePath: ""' "$BUILD/next.config.ts" || stop "next.config.ts has no basePath line to set."
  perl -pi -e "s{basePath: \"\"}{basePath: \"$BASE\"}" "$BUILD/next.config.ts"
  find "$BUILD/src" -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.js' -o -name '*.jsx' -o -name '*.mjs' -o -name '*.css' \) -print0 |
    xargs -0 perl -pi -e "s{([\"'\`(])/(assets/|gallery/|social/|icon[-.]|favicon\\.ico|apple-touch-icon\\.png|#)}{\$1$BASE/\$2}g; ${STOP_FIX:-}"
  git -C "$BUILD" --no-pager diff --stat | sed 's/^/   /'
fi

echo "3. Install and build"
( cd "$BUILD" && $INSTALL && NEXT_PUBLIC_BASE_PATH="$BASE" npm run build ) || stop "The install or the build did not finish. Nothing was kept."
[ -f "$BUILD/out/index.html" ] || stop "The build wrote no pages."

echo "4. The strip"
TWIN="${STRIP_TWIN:-}"
if [ -n "$TWIN" ] && [ -d "$BUILD/out/$TWIN" ]; then
  # The second language's pages first, in their own words. The run after it leaves them alone.
  if [ -n "${STOP_MORE_TWIN:-}" ]; then
    python3 -I "$HERE/add-strip.py" "$BUILD/out/$TWIN" "${STOP_SAYS_TWIN:-$SAYS}" --back "${STRIP_BACK_TWIN:-Back to today}" --home "/$TWIN/" --more "${STOP_MORE_TWIN%%|*}" "${STOP_MORE_TWIN#*|}"
  else
    python3 -I "$HERE/add-strip.py" "$BUILD/out/$TWIN" "${STOP_SAYS_TWIN:-$SAYS}" --back "${STRIP_BACK_TWIN:-Back to today}" --home "/$TWIN/"
  fi
fi
if [ -n "${STOP_MORE:-}" ]; then
  python3 -I "$HERE/add-strip.py" "$BUILD/out" "$SAYS" --more "${STOP_MORE%%|*}" "${STOP_MORE#*|}"
else
  python3 -I "$HERE/add-strip.py" "$BUILD/out" "$SAYS"
fi

echo "5. Every link, with the version standing where it will be served"
mkdir -p "$STAGE$BASE"
cp -R "$BUILD/out/." "$STAGE$BASE/"
# The strip leads out of the version, to today and to the list. Stand-ins for those, so only they may leave.
standin() { # an address, with or without a #part
  page="${1%%#*}"; part=""
  case "$1" in *"#"*) part="${1#*#}" ;; esac
  mkdir -p "$STAGE$page"
  printf '<!doctype html><title>a stand-in</title><p id="%s"></p>\n' "$part" > "$STAGE${page%/}/index.html"
}
standin "/"
if [ -n "${STOP_MORE:-}" ]; then standin "${STOP_MORE#*|}"; fi
if [ -n "$TWIN" ]; then
  standin "/$TWIN/"
  if [ -n "${STOP_MORE_TWIN:-}" ]; then standin "${STOP_MORE_TWIN#*|}"; fi
fi
# A version kept after another one has a list that opens the earlier ones. They live beside it, at the site's own
# /earlier/<name>/, so they are stood in for too: only those, and only the ones its own list opens.
if [ -f "$BUILD/out/earlier/stops.txt" ]; then
  while IFS= read -r other || [ -n "$other" ]; do
    case "$other" in "" | *[!a-z0-9-]*) continue ;; esac
    [ "$other" = "$NAME" ] && continue
    standin "/earlier/$other/"
    if [ -n "$TWIN" ]; then standin "/earlier/$other/$TWIN/"; fi
  done < "$BUILD/out/earlier/stops.txt"
fi
python3 -I "$HERE/check-links.py" "$STAGE" || stop "A link in this version does not hold. Nothing was kept."

echo "6. The branch stop/$NAME"
git -C "$TOP" worktree add -q --no-checkout --detach "$KEPT" "$COMMIT"
git -C "$KEPT" symbolic-ref HEAD "refs/heads/stop/$NAME"
git -C "$KEPT" read-tree --empty
cp -R "$BUILD/out/." "$KEPT/"
printf 'This site as it was on %s (commit %s), built once for the folder %s/. Kept as it is: never built over.\n' "$DAY" "$(git -C "$TOP" rev-parse --short "$COMMIT")" "$BASE" > "$KEPT/README.md"
# The deploy copies this branch with git archive, which leaves these two files out.
printf 'README.md export-ignore\n.gitattributes export-ignore\n' > "$KEPT/.gitattributes"
git -C "$KEPT" add -A
MSG="$WORK/message-$NAME.txt"
{
  printf ':bookmark: release(stop): %s, the site as it was on %s\n\n' "$NAME" "$DAY"
  printf 'Built once from %s for the folder %s/, with the strip that leads back to today.\nNever built over: a later version gets a new name.\n' "$(git -C "$TOP" rev-parse --short "$COMMIT")" "$BASE"
  if [ -n "${STOP_TRAILERS:-}" ]; then printf '\n%s\n' "$STOP_TRAILERS"; fi
} > "$MSG"
git -C "$KEPT" commit -q -F "$MSG"
echo "ok    stop/$NAME is kept: $(git -C "$KEPT" rev-parse --short HEAD), $(git -C "$KEPT" ls-files | wc -l | tr -d ' ') files, $(du -sh "$BUILD/out" | cut -f1)"
echo "      Next: add it to src/data/earlier.ts. The owner pushes it: git push origin stop/$NAME"
