#!/bin/sh
# Build the preview, if there is one.
#
# The preview is the next version of the site while it is being made ready. It lives on the branch named
# `preview`. When that branch holds something `main` does not, this builds it for the folder /preview/ and gives
# every page one thin strip: "A preview: not live yet. Back to today". Merging `preview` into `main` is the
# publish: after it the two are the same, and there is no preview until the next change.
#
#   sh scripts/build-preview.sh      run it before `npm run build`, from the top of the repository
#
# It then tells the site's own build that a preview is there (NEXT_PUBLIC_PREVIEW=1), so the list of versions can
# show it last, as "Coming". scripts/bring-earlier.sh copies the built preview into out/preview/ afterwards.
#
# A preview that does not build never stops the live site from being published. This says why, in one line, and
# the site is published without a preview.
#
# Settings (all optional):
#   PREVIEW_BRANCH    the branch to preview (default: preview)
#   PREVIEW_DIR       the throwaway folder it is built in (default: a folder in the system's temporary place)
#   PREVIEW_INSTALL   how its packages are installed (default: npm ci)
#   PREVIEW_SAYS      the strip's words (default: A preview: not live yet.)
#   STRIP_GROUND, STRIP_INK   the strip's two colours, when the home has its own
# A site in two languages also sets, for the pages of its second language:
#   STRIP_TWIN         that language's folder (es)
#   PREVIEW_SAYS_TWIN  the strip's words in it
#   STRIP_BACK_TWIN    "Back to today" in it
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
BRANCH="${PREVIEW_BRANCH:-preview}"
DIR="${PREVIEW_DIR:-${RUNNER_TEMP:-${TMPDIR:-/tmp}}/preview-build}"
INSTALL="${PREVIEW_INSTALL:-npm ci}"
SAYS="${PREVIEW_SAYS:-A preview: not live yet.}"

none() { echo "preview: $1"; exit 0; }
# In a workflow run this shows as a warning on the run's page.
failed() { echo "::warning::The preview was not built: $1 The live site is published without it."; exit 0; }

ref=""
for r in "refs/heads/$BRANCH" "refs/remotes/origin/$BRANCH"; do
  if git rev-parse -q --verify "$r^{commit}" >/dev/null; then ref="$r"; break; fi
done
[ -n "$ref" ] || none "there is no branch named $BRANCH, so there is nothing to preview."
[ "$(git rev-list --count "HEAD..$ref" 2>/dev/null || echo 0)" -gt 0 ] || none "$BRANCH holds nothing that is not live already."
[ "$(git rev-parse "$ref^{tree}")" != "$(git rev-parse "HEAD^{tree}")" ] || none "$BRANCH is the same as the live site."

if [ -e "$DIR/.git" ]; then
  git -C "$DIR" checkout -q --detach "$ref" || failed "its folder could not be brought up to date."
else
  git worktree add -q --detach "$DIR" "$ref" || failed "its folder could not be made."
fi

( cd "$DIR" && $INSTALL && NEXT_PUBLIC_BASE_PATH=/preview NEXT_PUBLIC_PREVIEW= npm run build ) ||
  failed "its build stopped (the lines above say where)."
[ -f "$DIR/out/index.html" ] || failed "its build wrote no pages."
TWIN="${STRIP_TWIN:-}"
if [ -n "$TWIN" ] && [ -d "$DIR/out/$TWIN" ]; then
  # The second language's pages first, in their own words. The run after it leaves them alone.
  python3 -I "$HERE/add-strip.py" "$DIR/out/$TWIN" "${PREVIEW_SAYS_TWIN:-$SAYS}" --back "${STRIP_BACK_TWIN:-Back to today}" --home "/$TWIN/" ||
    failed "the strip could not be added."
fi
python3 -I "$HERE/add-strip.py" "$DIR/out" "$SAYS" || failed "the strip could not be added."

# Every link in the preview, with it standing where it will be served. Today's site and the earlier versions are
# stood in for, so a slip in the preview is found here and cannot hold the live site back.
STAGE="$DIR/stage"
mkdir -p "$STAGE/preview"
cp -R "$DIR/out/." "$STAGE/preview/"
printf '<!doctype html><title>today</title>\n' > "$STAGE/index.html"
if [ -n "$TWIN" ]; then
  mkdir -p "$STAGE/$TWIN"
  printf '<!doctype html><title>today</title>\n' > "$STAGE/$TWIN/index.html"
fi
if [ -f "$DIR/out/earlier/stops.txt" ]; then
  while IFS= read -r name || [ -n "$name" ]; do
    case "$name" in "" | *[!a-z0-9-]*) continue ;; esac
    mkdir -p "$STAGE/earlier/$name"
    printf '<!doctype html><title>earlier</title>\n' > "$STAGE/earlier/$name/index.html"
    if [ -n "$TWIN" ]; then
      mkdir -p "$STAGE/earlier/$name/$TWIN"
      printf '<!doctype html><title>earlier</title>\n' > "$STAGE/earlier/$name/$TWIN/index.html"
    fi
  done < "$DIR/out/earlier/stops.txt"
fi
python3 -I "$HERE/check-links.py" "$STAGE" >/dev/null ||
  failed "a link in it does not hold (python3 -I scripts/check-links.py $STAGE shows which)."

if [ -n "${GITHUB_ENV:-}" ]; then echo "NEXT_PUBLIC_PREVIEW=1" >> "$GITHUB_ENV"; fi
echo "preview: built from ${ref#refs/}. For the site's own build, set NEXT_PUBLIC_PREVIEW=1 (a workflow run has it set already)."
