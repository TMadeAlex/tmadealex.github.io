# For any AI helper working in this repository

This page is public, and it is written for anyone to read: the owner, a visitor, and any AI helper (Claude Code,
Codex, Copilot, or another) that is asked to work here. If you are a helper, read it before you change anything.

This repository is a person's own small website. It is served by GitHub Pages. The person it speaks for owns it.

## The owner decides

- The owner decides what this site says and what stays on it. You carry out what you are asked, and nothing more.
- Never write about the owner's life, work, beliefs or plans unless the owner gave you those words, or published them
  on a page of his own. Every figure and quotation names where it was read, in `src/data/sources.ts`, and nothing is
  rounded up, inferred or promised. If a section is empty, leave it empty.
- A figure, a code or a partner is one line, lower down, with the risk note beside it. Nothing on the site sells.
- Never turn the site on for the owner. `ready` and `indexable` in `src/data/site.ts` change only when the owner asks.
- If you are unsure what the owner wants, say so and stop. Do not guess, and do not fill the gap.

## Change words only in `src/data`

- Every word and every setting lives in `src/data/`: `site.ts`, `home.ts`, `schedule.ts`, `trading.ts`,
  `photography.ts`, `gallery.ts`, `contact.ts`, `support.ts`, `marks.ts`, `friends.ts`, `remembers.ts` and `sources.ts`. A change to what the site says is a change to those
  files and nothing else.
- Leave the pages, the components, the styles, the workflow and the scripts alone unless you are asked to change them
  by name. If a request seems to need it, say what you would change and why, before you change it.
- His photographs are shown from his own photography site's picture host (`images.squarespace-cdn.com`), as `<img>`
  only, each listed in `PROVENANCE.md`; emptying `src/data/gallery.ts` takes them all off. Any other picture is a file
  in `public/gallery/`. The front page's video cards show YouTube's own thumbnails (`i.ytimg.com`), also as `<img>`
  only, listed in `PROVENANCE.md`. Never link a picture from any other website. His TRADERMADE art stays off `main` until he says yes.

## The friends page

- `/friends/` is a page of thanks to the people the owner stands beside. It is not a page of referrals: no code, no
  affiliate link, and no claim about how close anyone is. Its two shout-outs (TheGexLab, a partner's own page that
  names his code, and Relay, Drooby's tool) each say what they are in plain words, with the risk note beside them.
- Someone is added when a public page shows the two side by side, or at the word of the member of his community
  who made this site (Christopher, 12 December 2026). Their card says which, with the day; a page that shows them
  side by side is named with the day it was read, and so is the page their own line was read on. Nothing comes
  from a message, a moment of a stream or a private server, and none of their figures is repeated.
- Nobody's picture, avatar or logo is copied. A friend is a name set in type, the handle they are best known by
  (kept in the data without its @; the page draws the @ in its own element, so no file holds an @ followed by a
  dotted name, the shape of an email address), one short line, and links to the pages they publish:
  Instagram first, then X, then YouTube, then the rest. Nothing on an Instagram or X page is described or copied,
  but for a bio's own line quoted where it says what the card says.
- One more friend is one more entry in `src/data/friends.ts`, with its Spanish words in `src/data/es/friends.ts`.
  Keep the list in the order of the alphabet. Every link on the page opens the stay-or-leave card first.

## Two languages

- English first; every page has a Spanish twin under `/es/`, drawn from the same view with `src/data/es/`.
- His own words (anything in quotation marks, his figures, his strategy names) stay in his English on the Spanish
  pages, with a `translation` under them, marked as one. Never present a translation as his words.
- After changing English words in `src/data`, change the same words in `src/data/es` in the same commit, and redraw
  the share pictures (`npm run build`, then `npm run share-cards`).
- The Spanish pages carry a note that the translation is unreviewed until Alex says otherwise.

## Never add these

- No tracking of any kind: no analytics, no pixels, no fingerprinting, no cookies. What is kept in a visitor's
  browser (localStorage) is their own choices: night or morning, PARTY_MODE, the pill, how much the site draws (full,
  lighter or still), and that the welcome has been shown. It is never sent anywhere.
- **The cookie's list is the truth.** The cookie at the bottom left of every page opens a card that lists everything
  the site keeps, each item by its real name: `src/data/remembers.ts` (Spanish: `src/data/es/remembers.ts`). Before
  the site keeps anything new, put it on that list first, under a name that starts with `tmadealex-`. Only
  `src/lib/look.ts` touches the browser's storage. When a visitor asks the site not to remember, or the browser sends
  the Global Privacy Control signal, everything is cleared and nothing is kept again but the answer (with the signal,
  not even that). Run `python3 -I scripts/check-remembers.py` after any change near it.
- No forms. The contact page is a list of links.
- No third-party scripts, fonts or frames, and no pictures from elsewhere but the two hosts named above (his photography
  site, YouTube's thumbnails). A visitor's browser asks this site for everything else. Adding a third host is a change to
  the privacy wording too (README, the footer and the colophon in `src/data`), not only to `check-links.py`.
  Fonts are built in when the site is built. Icons come from the `@phosphor-icons/react` package (duotone), and motion
  from the `motion` package; both are part of the site's own code. So is the `three` package: it draws the modelled
  desk at the end of the trading page, and nothing else. It is one file of the site's own, fetched only when that desk
  comes near, and never for a device that asks for less motion, saves data or cannot draw it: those see the drawing.
- Nothing moves for a visitor whose device asks for less motion, or who chose "still" in the welcome or the menu: no
  cursor candles, no parallax, no breathing, no iris. PARTY_MODE then changes colour only. "Lighter" draws the desk
  more simply and leaves out the cursor candles and the rain of numbers. Nothing flashes, in PARTY_MODE or anywhere.
- The candles drawn on the pages (the front page, the trading desk, the cursor, the replay at the chair) are made up and say so where it
  matters. They are never presented as market data or as anyone's trades.
- **Support is one list** (`support.ts`, Spanish in `es/support.ts`), shown twice by one component: as the window that
  opens from the button at the top and from the foot of every page, and as the page `/support/` (`/es/support/`). Only
  ways the owner publishes on a page of his own go on it. No helper supplies, invents or guesses an address, a handle or
  a code.
- No wallet connection, no custody, no checkout and no minting. The support panel shows the owner's own address and
  a button that copies it. That is all it will ever do.
- No new package without saying which one, why, and what it loads.

## Earlier versions, and the preview

Nothing made for this site is thrown away. An earlier version of it can still be opened, as it was on its day, and
the next version can be looked at before it goes live. Both are served from a folder at the site's own address.

- **An earlier version** is called a stop. It is built once, from one commit, for the folder `/earlier/<name>/`, and
  its built pages are kept on a branch of their own, `stop/<name>`. The deploy copies that branch into the site. It
  never builds a stop again. Each page of a stop carries one thin strip: "An earlier version, kept as it was on
  <day>. Back to today" (in Spanish on the Spanish pages).
- **The list** is `src/data/earlier.ts` (Spanish: `src/data/es/earlier.ts`), oldest first. It is shown on one page,
  `/earlier/` and `/es/earlier/`.
- **That page is quiet until it is linked.** Search engines are asked not to list it. One switch, `linked` in
  `src/data/earlier.ts`, puts a door to it in the GitHub menu at the top, in the foot of every page and on the
  never-lost page; while it is off, no page links to it. It changes only when the owner says so. The preview, when
  one is published, is a second entry in the GitHub menu; it never stands in for the earlier versions.
- **Choose the moment with care.** A stop shows that day's words again, and other people's names with them. Never
  keep a version that says something the site later took back or corrected: keep the version after the correction, or
  leave that moment out. The two versions of 24 November 2026 are on the list for that reason with no stop.
- **To keep a new one:** when a change a visitor would notice is about to go live, keep the version it replaces.
  `sh scripts/build-stop.sh <name> <commit> "<day>"` (the commit is `main` as it stands; the settings for the strip's
  colours and its Spanish words are at the top of that script). Then, in `src/data/earlier.ts` and its Spanish twin,
  take `now: true` off that version and add the new one with `now: true`. The owner pushes the branch
  (`git push origin stop/<name>`) before the change is merged.
- **To put one away:** change its `open` to `false` in `src/data/earlier.ts`. That is the whole change. Its box stays
  on the list with no link, its pages are no longer served, and its branch stays where it is. Nothing is deleted.
- **A stop is never built over.** A change to an earlier version is a new stop with a new name.
- **The preview.** If a branch named `preview` holds something `main` does not, the deploy also builds it and serves
  it at `/preview/`, with the strip "A preview: not live yet. Back to today", and the list shows it last, as
  "Coming". Merging `preview` into `main` is the publish. A preview that does not build never holds the live site
  back. Only the owner creates or pushes that branch.
- A build that is served from a folder (a stop, the preview) always tells search engines not to list it, and
  `src/app/robots.ts` asks them to leave `/earlier/` and `/preview/` alone.
- To see the whole site on your own computer, earlier versions included: `npm run build`, then
  `sh scripts/bring-earlier.sh`, then the link check.

## Never ask for a secret

- Never ask anyone for a password, a sign-in code, a recovery code, a private key or a seed phrase. Not to help, not
  to check, not for any reason. Nothing in this repository needs one.
- If someone offers you one, do not read it back, do not store it and do not use it. Say plainly that it should be
  kept private, and that it should be changed if it was shown to anyone.
- Never read, print or commit a `.env` file, a key or a token.

## Run the build before you propose a change

```sh
npm ci
npm run lint
npm run build
sh scripts/bring-earlier.sh
python3 -I scripts/check-links.py
python3 -I scripts/check-remembers.py
```

All six must pass. Say what you ran and what it printed. If something fails, say so: do not hide it and do not
switch a check off to make it pass. Stop a preview server when you are done with it.

## Every change gets an AstroLog entry

His [AstroLog](https://tmadealex.github.io/changelog-astro-public/) is the plain-words record of everything done to his
home, newest first. Nothing writes it automatically, so every change merged here gets an entry there, written with the
change itself.

- Write the entry in the AstroLog's source repository, `TMadeAlex/changelog-astro`, following its `AGENTS.md`: one file
  in `changelog/`, with `repo: "site"`. Until the change is live, the entry waits in `changelog/drafts/`.
- Offer the two together, so the owner merges this change and publishes its entry in one go. If you cannot reach the
  AstroLog's source, say so when you offer the change, so the entry is not forgotten.
- Before rewording anything about him, check `src/data`: a phrase that looks odd may be his own words, quoted with its
  source.

## How a change is offered

- Work on a branch and open a pull request against `main`. A person merges it, with a merge commit. Do not merge your
  own work, do not force-push, and do not rewrite history.
- Delete nothing. If something should go, say so and let the owner decide.
- Say in the commit message that an AI helped, and which one. Run `sh scripts/install-hooks.sh` once per clone.
- Write plainly: short sentences, British spelling, no jargon. The owner should be able to read every line you wrote.
