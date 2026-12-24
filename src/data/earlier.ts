/*
 * Earlier versions of this site: every version, oldest first.
 *
 * A version that is kept stays as it was on its day and can still be opened, at /earlier/<id>/ under the
 * site's own address. The page at /earlier/ (and /es/earlier/) shows this list.
 *
 *   id     the version's short name. It is also its folder (/earlier/<id>/) and the branch that holds its
 *          built pages (stop/<id>). Never reuse one.
 *   name   what the version is called.
 *   day    the day it went live, as words.
 *   line   one plain line: what a visitor would have noticed.
 *   entry  where the AstroLog tells that day's story.
 *   open   true: the version can be opened. false: it is not shown. Its box stays on the list with no link,
 *          and its pages are not served. Nothing is deleted: for a kept version, the same word brings it back.
 *   note   for a version that is not shown: one line saying why. Without one, the list says "Put away".
 *   now    true on one version only: the site as it stands today.
 *
 * To take a kept version off the site, change its `open` to false. That is the whole change.
 *
 * The two versions of 24 November are on the list but were never kept (they have no stop/ branch), so their
 * `open` stays false: a line on them was corrected on 3 December, and a version is not shown again with
 * words the site later corrected.
 */

const log = "https://tmadealex.github.io/changelog-astro-public/changelog/site";

export interface Version {
  id: string;
  name: string;
  day: string;
  line: string;
  entry?: string;
  open: boolean;
  note?: string;
  now?: boolean;
}

const corrected = "Not kept as a version: one line on it was corrected on 3 December, so it is not shown again. Its story is in the AstroLog.";

export const earlier = {
  /*
   * THE SWITCH. false: no page of this site links to the list; it is reached only by its own address
   * (/earlier/). true: it is always one click away: in the GitHub menu at the top, in the foot of every page,
   * and on the never-lost page, under "Behind this site" (the three sister sites' shared bones, 12 December 2026).
   * It changes only when TMade Alex says so. Switched on by Christopher on 7 December 2026, so that
   * TMade Alex can find it easily and switch it off himself if he would rather.
   */
  linked: true,

  href: "/earlier/",
  /* The door on the never-lost page, and its short name in the GitHub menu and the foot. Shown only when `linked` is true. */
  door: "Earlier versions of this site",
  short: "Earlier versions",

  kicker: "Earlier versions",
  title: "This site, as it was",
  line: "Every version of this site, oldest first. A version that is kept opens just as it was on its day.",
  quiet: "This page is not linked from any other page of this site, and search engines are asked not to list it.",
  listLabel: "The versions of this site, oldest first",
  here: "You are here",
  open: "Open it as it was",
  openLabel: "Open this site as it was:",
  changed: "Its story in the AstroLog",
  changedLabel: "The story in the AstroLog:",
  away: "Put away. This version is not shown now.",

  versions: [
    {
      id: "the-desk-and-the-lens",
      name: "The desk and the lens",
      day: "24 November 2026",
      line: "His website goes live. Every page is seen through one of two pieces of glass: his trading screen or his camera.",
      entry: `${log}/2026-11-24-his-website-goes-live-the-desk-and-the-lens/`,
      open: false,
      note: corrected,
    },
    {
      id: "spanish-and-the-red-pill",
      name: "Spanish, and the red pill",
      day: "24 November 2026",
      line: "Every page gets a Spanish twin and a welcome on the first visit, and the trading desk gains the red pill and the blue pill.",
      entry: `${log}/2026-11-24-his-website-speaks-spanish-with-a-welcome/`,
      open: false,
      note: corrected,
    },
    {
      id: "the-studio-and-the-chair",
      name: "The studio and the chair",
      day: "3 December 2026",
      line: "His prints hang round a curved wall, the trading page ends at a desk seen from the seat, and the tab shows a mark of his own name.",
      entry: `${log}/2026-12-03-the-studio-his-prints-round-a-curved-wall/`,
      open: true,
    },
    {
      id: "a-desk-you-could-touch",
      name: "A desk you could touch",
      day: "7 December 2026",
      line: "The desk at the end of the trading page is a small model, lit, and the studio has a photographer's light.",
      entry: `${log}/2026-12-07-a-desk-you-could-touch/`,
      open: true,
    },
    {
      id: "the-desk-stays-up",
      name: "The desk stays up, and a choice of graphics",
      day: "8 December 2026",
      line: "The modelled desk no longer falls back to the drawing by itself, and the welcome asks how much the site should draw.",
      entry: `${log}/2026-12-08-the-desk-stays-up-and-a-choice-of-graphics/`,
      open: true,
    },
    {
      id: "the-desk-you-can-play",
      name: "The desk you can play",
      day: "8 December 2026",
      line: "Six screens and a laptop, a candle replay to step through, and things on the desk that answer when they are touched.",
      entry: `${log}/2026-12-08-the-desk-you-can-play/`,
      open: true,
    },
    {
      id: "the-studio-a-museum-light",
      name: "The studio, lit like a museum",
      day: "8 December 2026",
      line: "A cool light rises up the studio's wall under every print, and nothing hangs in front of the art.",
      entry: `${log}/2026-12-08-the-studio-lit-like-a-museum/`,
      open: true,
    },
    {
      id: "friends-and-three-marks",
      name: "Friends, three marks and the cookie",
      day: "12 December 2026",
      line: "A page of thanks to the people he stands beside, each of the three drawings of his name in a place of its own, and a cookie that shows everything the site keeps.",
      entry: `${log}/2026-12-12-friends-three-marks-and-the-cookie/`,
      open: true,
    },
    {
      id: "friends-you-can-open",
      name: "Friends you can open",
      day: "12 December 2026",
      line: "Each friend opens a card with their own pages, the row of friends never ends, and the bar and the foot are laid out as on the two sister sites.",
      entry: `${log}/2026-12-12-friends-you-can-open-and-the-shared-bones/`,
      open: true,
    },
    {
      id: "more-doors-for-every-friend",
      name: "More doors for every friend",
      day: "12 December 2026",
      line: "Every friend's card opens more of their own pages, every tile has a handle and a line to tease, and two shout-outs stand side by side.",
      entry: `${log}/2026-12-12-more-doors-for-every-friend/`,
      open: true,
    },
    {
      id: "support-as-a-page",
      name: "Support as a page",
      day: "24 December 2026",
      line: "The Support window's list has a page of its own, in English and Spanish, and Support stands at the end of every page.",
      entry: `${log}/2026-12-24-support-as-a-page/`,
      open: true,
      now: true,
    },
  ] as Version[],

  /*
   * The preview: the next version, while it is being made ready. It is shown last, and only when there is
   * one. The build is told by NEXT_PUBLIC_PREVIEW (scripts/build-preview.sh sets it when the branch named
   * `preview` holds something `main` does not).
   */
  preview: {
    there: process.env.NEXT_PUBLIC_PREVIEW === "1",
    label: "Coming",
    name: "The preview",
    /* Its name in the GitHub menu. */
    short: "Preview",
    line: "What is being made ready for this site. It is not live yet, and it may change.",
    href: "/preview/",
    open: "Open the preview",
  },
};

export type Earlier = typeof earlier;

/** The earlier versions that are served: open, and not the one a visitor is standing in. */
export const served = (): Version[] => earlier.versions.filter((v) => v.open && !v.now);
