/*
 * What this site remembers: the one list of everything kept on a visitor's device at this address, by its real
 * name in the browser's storage, with what each is for. The cookie at the left of the bar at the foot of every
 * page opens a card that shows this list, and the card's one button clears it.
 *
 * THE TWO RULES
 *   1. The list is the truth. Anything the site keeps on a device is in `items`, under its real name. Before the
 *      site keeps anything new, it is added here first (and to src/data/es/remembers.ts). Every name starts with
 *      `prefix`, so a name that someone forgot to list is still cleared. `python3 -I scripts/check-remembers.py`
 *      checks this list against the source.
 *   2. "No" means nothing. When a visitor asks the site not to remember, or the browser sends the Global Privacy
 *      Control signal, everything on the list is cleared and nothing is kept again. The only thing kept is the
 *      answer itself (`answer.key`), and with the browser's signal not even that.
 *
 * Only one file touches the browser's storage: src/lib/look.ts. It holds the script that runs before the page is
 * drawn, the one place a choice is kept, and what the card needs (to show what is kept, to clear it, and to keep
 * or remove the answer). The card itself is src/components/chrome/Remembers.tsx. The pattern was first built for
 * Market Athlete's house, whose docs/THE-COOKIE.md writes it down for any site.
 */

export interface Kept {
  /** The real name of the item in the browser's storage. */
  key: string;
  /** What it is, in a word or two. */
  name: string;
  /** What it is for, in plain words. */
  text: string;
  /** true: the card shows the word that is kept. false: it only says whether something is kept. */
  shown: boolean;
}

/** Every name this site keeps starts with this. */
export const prefix = "tmadealex-";

export const remembers = {
  /* The cookie itself: what a screen reader calls the button, and what the pointer shows over it. */
  label: "What this site remembers",

  title: "What this site remembers",
  lead: "Everything this site keeps is kept on this device, in this browser's own storage, under the names below. There is nothing else.",

  /* The site's own five. */
  items: [
    {
      key: "tmadealex-look",
      name: "The look",
      text: "Night or morning, once you choose one, so the next page opens in the same look.",
      shown: true,
    },
    {
      key: "tmadealex-graphics",
      name: "How much it draws",
      text: "Full, lighter or still, once you choose one in the welcome, in the menu or under the desk.",
      shown: true,
    },
    {
      key: "tmadealex-party",
      name: "PARTY_MODE",
      text: "Kept only while PARTY_MODE is switched on: the one word “on”.",
      shown: true,
    },
    {
      key: "tmadealex-pill",
      name: "The pill",
      text: "Kept only after the red pill is taken on the trading page: the one word “red”.",
      shown: true,
    },
    {
      key: "tmadealex-arrival",
      name: "The welcome",
      text: "That the welcome has been shown here, so it does not open by itself again: the figure of its round, “2”. When the way it is remembered changes, the round goes up and everyone is shown the welcome once more.",
      shown: true,
    },
  ] as Kept[],

  /* The one answer. While it is kept, nothing else is. */
  answer: {
    key: "tmadealex-remember",
    name: "Your answer",
    text: "Kept only if you ask this site not to remember: the one word “no”. While it is there, the site keeps nothing else.",
    shown: true,
  } as Kept,

  /*
   * His AstroLog, the record of every change, is a separate set of pages served at this same address
   * (/changelog-astro-public/), so what it keeps sits in the same storage. It is listed here so the list is whole,
   * and the button clears it too. Those pages read the answer as well (their arrival/org.js): while it is kept, or
   * while the browser sends its signal, they keep nothing.
   */
  beside: {
    title: "Kept by the AstroLog",
    lead: "The AstroLog, the record of every change to this home, is a separate set of pages at this same address, so what it keeps sits in the same storage. It has a welcome of its own, which this site's welcome does not hide.",
    items: [
      {
        key: "tmadealex-astrolog",
        name: "How those pages look",
        text: "The look, how much moves and the size of the words, once you choose them there.",
        shown: false,
      },
      {
        key: "tmadealex-astrolog:visits",
        name: "Your last visit there",
        text: "When those pages were last opened on this device, so they can show what is new since.",
        shown: false,
      },
    ] as Kept[],
    honours: "Those pages read your answer too. While it is kept, they keep nothing.",
  },

  now: "On this device now:",
  nothing: "nothing",
  kept: "something is kept",

  /* What is fetched from elsewhere (the pattern's 1.1 row, Christopher's word of Dec 12), each address with what comes
     from it. Checked against the built pages. */
  fetched: "What is fetched from elsewhere",
  fetchedFrom: [
    { host: "images.squarespace-cdn.com", what: "his photographs on the photography page, shown from his own photography site (Squarespace serves its pictures from here)" },
    { host: "i.ytimg.com", what: "the four video pictures on the front page: YouTube's own thumbnails of the videos they open" },
  ],

  /* The way back to the welcome, from the card (Christopher's word of Dec 12: "without having to go incognito"). */
  welcomeLead: "The welcome of your first visit, where you chose the language, the look and the first door, opens again from here, and from Welcome again in the bar at the foot of every page.",
  welcome: "Welcome again",

  sent: "Nothing is sent anywhere, and no cookies are set: the cookie in the corner is a drawing. There are no trackers and no forms. A page asks this site for its files, his own photography site for his photographs and YouTube for four video pictures; those two see a visit, as any picture server does.",

  /* The one button, and what it says once it has been pressed. */
  ask: "Ask this site not to remember",
  asked: "Done. This site has cleared everything above, and from now on it keeps only your answer. Every visit starts in the look your device asks for, and the welcome is one press away in the bar below.",
  /* What the card says when it is opened again after that. */
  standing: "This site has been asked not to remember. It keeps only your answer.",
  undo: "Let this site remember again",
  /* The two round buttons at the foot of the card, while the card is longer than its window. */
  up: "To the top of this card",
  down: "To the foot of this card",
  undone: "This site remembers again: the look and your other choices as they stand now.",

  /* A browser's Global Privacy Control signal counts as the same answer. */
  signal: "This browser sends the Global Privacy Control signal. This site takes that as the same answer: it has cleared everything above and keeps nothing, not even the answer. Every visit starts in the look your device asks for, and the welcome is one press away in the bar below.",

  /* A browser that will not let a site keep anything. */
  blocked: "This browser does not let this site keep anything, so nothing is kept.",

  close: "Close",
};

export type Remembers = typeof remembers;
