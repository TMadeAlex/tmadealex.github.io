# His photographs: where each one is shown from

Every photograph in the photography page's gallery is the work of **Alexander Saladrigas** (TMade Alex), from the
*Personal* page of his own photography site. They are his. **All rights reserved.** They are not covered by any licence
this repository carries.

**None of them is copied into this repository.** The gallery shows each one from the picture host of his own site
(`images.squarespace-cdn.com`, the addresses his Personal page uses), at a width asked for with `?format=`: 750 px for
the grid, 1500 px for a tall picture opened large and 2500 px for a wide one. The list is
[`src/data/gallery.ts`](./src/data/gallery.ts). If he takes a picture down from his site, it goes from here too, and
emptying that list takes them all off this one.

- Chosen: his personal work, ahead of client and magazine work. No magazine cover and no brand campaign.
- Read: 23 November 2026.
- Shown: each one is credited *Photograph: Alexander Saladrigas* in the picture viewer, with a link back to
  <https://www.alexandersaladrigas.com/doc>, and the gallery carries the same credit underneath. Nothing was changed: no
  crop, no colour change.
- The studio (the switch above the gallery) shows the same pictures, at the grid's 750 px, round a drawn wall, with
  the same credit under the one in front. With its lights down, the prints not in front stand in shadow; the
  photographs themselves are not changed.
- Titles and places: as his Personal page captions them.

| In the gallery as | Title, as his site captions it | Page it is on | Image address on his site |
| --- | --- | --- | --- |
| `self-portrait` | Self Portrait, Motel, New York 2020 | https://www.alexandersaladrigas.com/doc | https://images.squarespace-cdn.com/content/v1/59e6dd62f9a61e35b8cbb284/1652422122646-GUMFOPLD0BEW5HJKHV43/Motel_SelfPortrait.jpg |
| `cuban-sisters` | Cuban Sisters, Hialeah Florida 2021 | https://www.alexandersaladrigas.com/doc | https://images.squarespace-cdn.com/content/v1/59e6dd62f9a61e35b8cbb284/1652401526934-JXZH9UJI9FZR98P5UY0P/cuban8.jpg |
| `untitled-upstate` | “Untitled”, Upstate New York, 2020 | https://www.alexandersaladrigas.com/doc | https://images.squarespace-cdn.com/content/v1/59e6dd62f9a61e35b8cbb284/1652424284348-4E1TBQHNL1W6UGF9YL18/Alexander_Farma.jpg |
| `los-3-cubanos` | Los 3 Cubanos, Hialeah Florida, 2021 | https://www.alexandersaladrigas.com/doc | https://images.squarespace-cdn.com/content/v1/59e6dd62f9a61e35b8cbb284/1652461642417-27BOVEY1QRB8K37TLLCT/cuban9.jpg |
| `dads-perris` | Dads, Perris California, 2022 | https://www.alexandersaladrigas.com/doc | https://images.squarespace-cdn.com/content/v1/59e6dd62f9a61e35b8cbb284/1652462618727-TANHTAPV4UFAKNO5N8OH/000056450006.jpg |
| `florida-project` | Florida Project, New Smyrna Beach, 2022 | https://www.alexandersaladrigas.com/doc | https://images.squarespace-cdn.com/content/v1/59e6dd62f9a61e35b8cbb284/1658286395746-76YPINVQRQY23290HB6O/FL_Project_BeachBrothers3.jpg |
| `cuban-apt` | Cuban Apt, Hialeah Florida, 2021 | https://www.alexandersaladrigas.com/doc | https://images.squarespace-cdn.com/content/v1/59e6dd62f9a61e35b8cbb284/1652463132394-5APIT9JUKQ7ZNE1RCZ0H/cuban_apt.jpg |
| `dads-miami` | Dads, Miami Florida, 2021 | https://www.alexandersaladrigas.com/doc | https://images.squarespace-cdn.com/content/v1/59e6dd62f9a61e35b8cbb284/1652402847042-T2K3FK3NW8BT5E73ZD24/Dads1c_final.jpg |
| `fatherless-boy` | Fatherless Boy, Orlando Florida 2022 | https://www.alexandersaladrigas.com/doc | https://images.squarespace-cdn.com/content/v1/59e6dd62f9a61e35b8cbb284/1652401387147-35CBGVUVHYQLU12V9TAO/FL_Project_03a_FS.jpg |

## The video pictures on the front page

The four cards under *Four seats, one person* each open a video at the moment he says the line on the card. The
picture on each card is YouTube's own thumbnail of that video, shown from YouTube (`i.ytimg.com`) as `<img>` and not
copied here, like his photographs. The ids are in `src/data/home.ts` (`video`).

| Card | Video | Channel | Picture |
| --- | --- | --- | --- |
| Futures trader | https://www.youtube.com/watch?v=-oA2tyZEsfw | TradersPost (ALPHAS) | the video's cover (`maxresdefault`) |
| Streamer, teacher, entertainer | https://www.youtube.com/watch?v=x_UvIwCmHAA | TMade Alex | the video's cover (`maxresdefault`) |
| Host | https://www.youtube.com/watch?v=DjtViPPtE7c | FundedNext (Meet the Trader) | the video's cover (`maxresdefault`) |
| Fashion photographer | https://www.youtube.com/watch?v=-oA2tyZEsfw | TradersPost (ALPHAS) | a still from the video (`hq2`) |

## His own mark: the tab and phone icons

The little picture in a browser tab, on a phone's home screen and in an app is TMade Alex's own name. It was drawn on
3 December 2026 by a helper (Alfred · ClaudeCodeCLI · Anthropic [Opus-5.5]) at Christopher's request, one of three
candidates for his own mark; all three, and how they were drawn, are on his brand shelf, the `brand-assets`
repository (`logo/`). **None is chosen yet. The name is his, and they come down on his word.**

| File | What it is | Where it shows |
| --- | --- | --- |
| `public/marks/tmade-alex-ta-clear-on-light.svg`, `-on-dark.svg` | "TA.", with a clear ground | the browser tab: the deep teal letters on a light tab bar, the white ones on a dark one |
| `public/icon-32.png`, `public/icon-32-on-dark.png` | "TA.", 32 px, drawn from those two | the tab, in a browser that does not take an SVG icon |
| `public/apple-touch-icon-night.png`, `public/phone-night-192.png`, `-512.png` | "TMade" over "Alex.", white letters on the night ground `#0c1719`, filled to the edges, the letters inside Android's safe zone (15 December 2026, Christopher's lean) | a phone's home screen and the manifest: **the live form** (`PHONE_ICON` in `src/data/phone-icon.ts`) |
| `public/apple-touch-icon-morning.png`, `public/phone-morning-192.png`, `-512.png` | the same letters in deep teal on the morning ground `#d5eaec` | kept for a swap: one word in `src/data/phone-icon.ts` |
| `public/apple-touch-icon.png` | a copy of the night form | for pages that name no phone icon. `scripts/make-share-cards.py` still draws this file with a clear ground: after running it, copy the live form back over it |
| `public/phone-monochrome-512.png` | the letters' outline in white on a clear ground | the manifest's single-colour picture, for phones that tint icons to their theme |
| `public/marks/tmade-alex-ta-clear-light-or-dark.svg` | "TA." in one file holding both clear forms, picking one by the device's setting | the tab, for Firefox (which skips `media`) |
| `public/icon-512.png`, `public/icon-512-on-dark.png` | "TMade" over "Alex.", 512 px, deep teal letters and white letters | apps, and anywhere a large icon is asked for |
| `public/icon.svg`, `public/icon-tmade-alex.svg` | "TA." and "TMade" over "Alex.", each on the dark circle with its thin ring | **retired on 12 December 2026**: kept as they were drawn, no longer linked from any page. The icons were made from these until then |

- **Clear grounds, from 12 December 2026** (Christopher's word): every place the site shows the mark as an icon uses
  the drawing with a clear ground, in place of the one on its dark circle. The page tells the browser which form to
  take by the browser's own light or dark setting. A browser that does not follow that takes one of the two, which may
  be the faint one on its bar.
- **Why two drawings.** A tab icon is 16 to 32 px, too small for "TMade Alex." to be read, so the tab shows his
  initials. From 180 px up, his name is shown in full.
- **The lettering** is this site's: Poppins SemiBold, as the header set "TMade Alex.", with the letters drawn as
  outlines. **The colours** are this site's too: white letters with one dot in `#34d4d8`, or deep teal letters
  (`#0c1719`) with the dot in `#249094`.
- **The PNGs** are drawn from the files in `public/marks/` by `scripts/make-share-cards.py`.

## His name, three ways: the three drawings, each in a place of its own

All three candidates are used, so that none has to be chosen between (11 December 2026). The six files below are the
letters and the dot of each candidate with a clear ground, in place of the dark circle and the thin ring: white
letters with the cyan dot (`#34d4d8`) for the night look, and deep teal letters (`#0c1719`) with the teal dot
(`#249094`) for the morning look. They were copied on 11 December 2026, byte for byte, from his brand shelf, the
`brand-assets` repository, folder `logo/clear/`, as that folder stood at commit `c9e948e` (8 December 2026; it has
been on that shelf's `main` since 12 December 2026). A helper drew them (Alfred · ClaudeCodeCLI · Anthropic [Opus-5.5]); how is told on
that shelf's own `PROVENANCE.md`. **None is TMade Alex's choice yet. The name is his, and each comes down on his
word.**

| File in `public/marks/` | What it is | Where it shows |
| --- | --- | --- |
| `tmade-alex-one-line-clear-on-dark.svg`, `-on-light.svg` | candidate (a): "TMade Alex." on one line | the menu at the top of every page; the contact page |
| `tmade-alex-two-lines-clear-on-dark.svg`, `-on-light.svg` | candidate (b): "TMade" over "Alex." | the contact page; the phone and app icons; and, from the same shelf, the top of his AstroLog and his tile there |
| `tmade-alex-ta-clear-on-dark.svg`, `-on-light.svg` | candidate (c): "TA." | the browser tab; the foot of every page; the contact page; the top right corner of the eight share pictures in `public/social/` |

- **Shown as drawn.** Each file is a square with the letters in its middle. The site shows it through a window the
  size of the letters (`src/styles/friends.css`), and the share pictures set the drawing's frame to its letters
  (`scripts/make-share-cards.py`). No shape and no colour is changed, and nothing is stretched.
- **The three together** are on the contact page, under *His name, three ways* (`src/data/marks.ts`).

## Not used

- **His TRADERMADE art** (the wordmark, the Whop banner and avatar). The site draws on its colours and typefaces but
  shows no copy of it: a site he has not yet claimed should not wear his logo as its own face. His art is listed in
  the `brand-assets` repository, with its own provenance.
- **The photograph on his Info page**, which has no caption.
- **Everything on his New page**: magazine and brand work, where the magazine or the brand may hold rights.

## The people in them

Most of these photographs are portraits. They are published by him, on his own site; they are shown here as he
captions them, and no one in them is named. If Alex would rather any one of them not be here, it comes out.
