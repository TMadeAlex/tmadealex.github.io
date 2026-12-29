/*
 * Every word and every setting of this site lives in this folder (src/data).
 * To change what the site says, change the text between the quote marks and
 * save. Nothing else needs touching.
 *
 *   site.ts         the name, the gift line, the menu, the colours, three switches
 *   home.ts         the front page
 *   schedule.ts     when he streams (shown in each visitor's own time)
 *   trading.ts      the trading page
 *   photography.ts  the photography page
 *   gallery.ts      the pictures on the photography page (empty on main)
 *   contact.ts      the contact page: links only
 *   marks.ts        his name, three ways: the three drawings of it, and where each sits
 *   support.ts      the ways he already offers: the Support window and the page /support/, one list
 *   friends.ts      the friends page: the people he stands beside, each on a page of their own
 *   remembers.ts    what the site keeps on a visitor's device: the list the cookie's card shows
 *   sources.ts      where every figure and quotation was read
 */

export interface Tone {
  /** The four shades of his TRADERMADE art. */
  primary: string;
  deep: string;
  mid: string;
  tint: string;
  /** The two lighter shades used on the dark ground. */
  onDark: string;
  onDarkSoft: string;
}

/** The menu's pages. `icon` names one of the menu's pictures (see SiteNav.tsx). */
export interface NavLink {
  href: string;
  label: string;
  icon: "trading" | "photography" | "contact";
}

export interface ExternalLink {
  label: string;
  href: string;
  icon?: "youtube" | "whop" | "x" | "instagram" | "camera" | "linkedin" | "github" | "code" | "log" | "map";
}

/** The welcome on a first visit: three short steps, every choice kept in the visitor's own browser. */
export interface Arrival {
  label: string;
  step: string;
  welcome: { title: string; sub: string };
  look: { title: string; sub: string };
  go: { title: string; sub: string };
  english: { name: string; line: string };
  spanish: { name: string; line: string };
  night: string;
  morning: string;
  party: string;
  doors: { id: "trading" | "photography" | "watch" | "stay"; title: string; line: string; href: string }[];
  next: string;
  back: string;
  done: string;
  skip: string;
  small: string;
  again: string;
  againShort: string;
}

/** How much the site draws: full, lighter or still. `heading` names the choice in the welcome and the menu. */
export interface Graphics {
  heading: string;
  full: { name: string; line: string };
  lighter: { name: string; line: string };
  still: { name: string; line: string };
}

/** One page's preview when its link is shared (drawn by scripts/make-share-cards.py). */
export interface ShareCard {
  path: string;
  image: string;
  description: string;
  alt: string;
}

/**
 * The never-lost page: every door of the site on one page. It has an address of its own and a
 * door in the menu, and a wrong address opens onto it too (with notFound's words on top).
 */
export interface Lost {
  href: string;
  /** The menu's word, and the fuller words a screen reader and a tooltip say. */
  door: string;
  doorLabel: string;
  kicker: string;
  title: string;
  line: string;
  /** Said under notFound.line when the address was wrong. */
  wrong: string;
  /** The four pages, each drawn as a box with its address over it, and one line each. */
  pages: { title: string; home: string; trading: string; photography: string; contact: string };
  his: { title: string; intro: string };
  behind: { title: string; intro: string };
  always: { title: string; intro: string };
}

export interface Site {
  name: string;
  /** The site's own address, so a shared link's preview can name its picture in full. */
  url: string;
  share: { home: ShareCard; trading: ShareCard; photography: ShareCard; contact: ShareCard };
  organisation: string;
  language: string;
  description: string;
  tone: Tone;
  indexable: boolean;
  ready: boolean;
  supportAddress: string;
  supportNetwork: string;
  supportNote: string;
  /** The one line near the top of every page saying who set the site up. */
  gift: { line: string; by?: { name: string; handle?: string; href: string } };
  nav: NavLink[];
  /** The Explore menu: his own pages elsewhere. */
  explore: { label: string; links: ExternalLink[] };
  /** Where this site's own source lives on GitHub, and the AstroLog: the record of every change to his home. */
  source: {
    menu: string;
    label: string;
    short: string;
    href: string;
    home: ExternalLink & { short: string };
    log: ExternalLink & { short: string };
    /** The map of his whole home, kept with the AstroLog. */
    map: ExternalLink & { short: string };
  };
  labels: { support: string; empty: string };
  /** The fixed bar at the foot of every page. `zone` names the time zone its times are in. */
  status: {
    label: string;
    next: string;
    until: string;
    scheduled: string;
    zone: string;
    risk: string;
    riskHref: string;
    /** The small arrow at the end of the strip, on a screen too narrow for all of it. */
    more: string;
    back: string;
  };
  look: { night: string; morning: string; toNight: string; toMorning: string; heading: string };
  /** `label` is what the switch is called for a screen reader and in its tooltip; it starts with `name`. */
  party: { name: string; label: string; on: string; off: string; hint: string; heading: string };
  /** How much the site draws: chosen in the welcome and in the menu, kept in the visitor's own browser. */
  graphics: Graphics;
  /** The language switch in the menu (it names the other language), and the welcome on a first visit. */
  languages: { heading: string; other: string; otherShort: string; otherLabel: string; otherLang: string; note: string };
  arrival: Arrival;
  holding: {
    title: string;
    lines: string[];
    gift: { line: string; by?: { name: string; href: string } };
  };
  notFound: { kicker: string; title: string; line: string; back: string; box: string };
  lost: Lost;
  footer: { lines: string[] };
  ui: {
    skip: string;
    menu: string;
    homeWord: string;
    openMenu: string;
    closeMenu: string;
    toTop: string;
    /** The button inside a long window or panel: down to its end, or back to its top. */
    jumpBottom: string;
    jumpTop: string;
    /** The phone menu's group of moves on the page itself. */
    thisPage: string;
    /** The risk window: opened from "Not financial advice" anywhere. */
    riskTitle: string;
    riskLead: string;
    riskMore: string;
    close: string;
    /** The cue at the bottom of the screen while a page is at its top. */
    scrollCue: string;
    scrollCueLabel: string;
    home: string;
    seeIt: string;
    openPicture: string;
    pictureCount: string;
    closePicture: string;
    previousPicture: string;
    nextPicture: string;
    ownAddress: string;
    network: string;
    copyAddress: string;
    addressCopied: string;
    supportHow: string;
  };
}

export const site: Site = {
  /* Who the site speaks for, and the organisation that holds it. */
  name: "TMade Alex",
  organisation: "TMadeAlex",
  url: "https://tmadealex.github.io",

  /*
   * What a link shows when it is pasted into a message or a post: a picture for each page and
   * a sentence. The pictures are in public/social/, drawn by scripts/make-share-cards.py from
   * the words and colours in this folder; run it again (after npm run build) when they change.
   */
  share: {
    home: {
      path: "/",
      image: "/social/og-home.png",
      description:
        "Futures trader, live streamer and host of TMade, and a fashion photographer in New York. Live streams Monday-Friday. Unofficial: set up as a gift by a member of his community, and still finding its fit.",
      alt: "TMade Alex, in his TRADERMADE colours: futures trader, live streamer, teacher, entertainer, host of TMade and fashion photographer, over a line of candles.",
    },
    trading: {
      path: "/trading/",
      image: "/social/og-trading.png",
      description:
        "Trade futures with confidence. His sessions in your own time, the names you will hear on stream, and his figures as he states them.",
      alt: "Trading, with his words “Trade futures with confidence.” beside a chart drawn as an illustration.",
    },
    photography: {
      path: "/photography/",
      image: "/social/og-photography.png",
      description:
        "I'm a fashion photographer based in New York. Alexander Saladrigas: his story in his own words, and his personal work, shown from his own site.",
      alt: "Photography, by Alexander Saladrigas, with his words “I'm a fashion photographer based in New York.” beside a camera lens.",
    },
    contact: {
      path: "/contact/",
      image: "/social/og-contact.png",
      description: "Every link goes to a page of his own: YouTube, X, Instagram, TRADERMADE on Whop, and his photography.",
      alt: "Contact: TMade Alex on YouTube, X, Instagram and Whop.",
    },
  },
  language: "en-GB",

  /* What a search result or a shared link would say. */
  description:
    "TMade Alex: futures trader, streamer and host of TMade, and a fashion photographer in New York. Unofficial: set up as a gift by a member of his community, and still finding its fit.",

  /* His colours, sampled from his TRADERMADE art. The whole site is drawn from these six values. */
  tone: {
    primary: "#34d4d8",
    deep: "#0c1719",
    mid: "#249094",
    tint: "#e6fafa",
    onDark: "#5fe0e3",
    onDarkSoft: "#9eeef0",
  },

  /* false = search engines are told not to list the site. It stays false until Alex says otherwise. */
  indexable: false,

  /* true = the pages show. false = every address shows the one quiet holding page. */
  ready: true,

  /*
   * A wallet address, and the network it is on. Only Alex can supply these, and
   * no helper ever does. While either is empty, the support panel is not on the site.
   */
  supportAddress: "",
  supportNetwork: "",
  supportNote: "",

  /*
   * The gift line, near the top of every page. The person who set the site up
   * is not named. To name someone, write {name} in the line and add
   * by: { name: "...", href: "https://..." }; {name} becomes a link to it.
   */
  gift: {
    line: "Unofficial: a friend in TMade Alex's community set this site up, not TMade Alex. TMade Alex's own pages are the real ones. This one is still finding its fit, and one word hands it over or takes it down.",
  },

  /*
   * The menu. The name at the top left always goes to the front page. Contact is not one of the pills in the
   * middle of the bar: it sits straight after Support (the three sister sites' shared bones, 12 December 2026).
   */
  nav: [
    { href: "/trading/", label: "Trading", icon: "trading" },
    { href: "/photography/", label: "Photography", icon: "photography" },
    { href: "/contact/", label: "Contact", icon: "contact" },
  ],

  /* The Explore menu at the top: his own pages elsewhere. Each opens his page, not this site. */
  explore: {
    label: "Explore",
    links: [
      { label: "YouTube @TMadeAlex", href: "https://www.youtube.com/@TMadeAlex", icon: "youtube" },
      { label: "TRADERMADE on Whop", href: "https://whop.com/tradermade/", icon: "whop" },
      { label: "X @TMadeAlex", href: "https://x.com/tmadealex", icon: "x" },
      { label: "Instagram @tmadealex", href: "https://www.instagram.com/tmadealex/", icon: "instagram" },
      { label: "alexandersaladrigas.com", href: "https://www.alexandersaladrigas.com/", icon: "camera" },
    ],
  },

  /* His home on GitHub, and this site's own source there, where Alex can change any word of it. */
  source: {
    menu: "GitHub",
    label: "Source on GitHub",
    short: "Source",
    href: "https://github.com/TMadeAlex/tmadealex.github.io",
    home: { label: "TMadeAlex on GitHub", short: "TMadeAlex", href: "https://github.com/TMadeAlex", icon: "github" },
    /* His AstroLog: everything done to this home since it was set up, in plain words, newest first. */
    log: {
      label: "What changed: his AstroLog",
      short: "What changed",
      href: "https://tmadealex.github.io/changelog-astro-public/",
      icon: "log",
    },
    /* The map of his whole home, kept with the AstroLog: every place in it, on one page. */
    map: {
      label: "Map of his home",
      short: "Map",
      href: "https://tmadealex.github.io/changelog-astro-public/map/",
      icon: "map",
    },
  },

  labels: {
    support: "Support",
    empty: "Nothing is here yet.",
  },

  /*
   * The thin bar fixed at the foot of every page. It shows his schedule, never whether a stream is live, in
   * New York time, his own time zone (Christopher, 12 December 2026). The trading page shows each visitor's own.
   */
  status: {
    label: "Schedule and source",
    next: "Next scheduled",
    until: "until",
    scheduled: "Scheduled now",
    zone: "New York time",
    risk: "Not financial advice",
    riskHref: "/trading/#risk",
    more: "More in this strip",
    back: "Back to the start of this strip",
  },

  /* The two looks. Night is the first design; morning is the same colours in daylight. */
  look: {
    heading: "Look",
    night: "Night",
    morning: "Morning",
    toNight: "Switch to the night look",
    toMorning: "Switch to the morning look",
  },

  /* PARTY_MODE: colour, confetti candles and a livelier cursor. Shift + P turns it on and off too. */
  party: {
    heading: "For fun",
    name: "PARTY_MODE",
    label: "PARTY_MODE: colour, confetti candles and a livelier cursor",
    on: "PARTY_MODE is on",
    off: "PARTY_MODE is off",
    hint: "Shift + P",
  },

  /*
   * How much the site draws. The choice is in the welcome, in the phone menu, and always under the desk at the end
   * of the trading page. Full is what a device that can draw it gets until the visitor chooses. Lighter draws
   * the desk at the end of the trading page more simply and leaves out the cursor's candles and the rain of numbers.
   * Still shows drawings in place of the models, and nothing moves by itself.
   */
  graphics: {
    heading: "How much it draws",
    full: { name: "Full", line: "Every light and shadow. The desk is a lit model." },
    lighter: { name: "Lighter", line: "The model drawn simply, and fewer moving extras." },
    still: { name: "Still", line: "Drawings in place of models. Nothing moves by itself." },
  },

  /*
   * The language switch in the menu names the other language: on an English page it offers
   * Spanish. `note` is shown at the top of pages in Spanish only (empty here).
   */
  languages: {
    heading: "Language",
    other: "Español",
    otherShort: "ES",
    otherLabel: "Leer esta página en español",
    otherLang: "es",
    note: "",
  },

  /*
   * The welcome on a first visit, one question at a time: language first (English is the
   * default), then the look, then where to go. Every choice stays in the visitor's own browser.
   * "Pull up" is his: "Pull up, ask questions in the chat" (his stream descriptions).
   * It opens again from "Welcome" in the status bar at the foot of every page, the phone menu
   * and the end note ("again", "againShort"), or with ?arrival=again on any address.
   */
  arrival: {
    label: "Welcome",
    step: "Step {n} of {total}",
    welcome: { title: "Pull up", sub: "TMade Alex's corner of the internet: the trading, the streams, the photography. First, your language." },
    look: { title: "Pick your screen", sub: "Night or morning, how much it draws, and PARTY_MODE if you feel like it. All of it changes any time from the menu." },
    go: { title: "Where to first?", sub: "Choose a door. Everything else is one tap away in the menu." },
    english: { name: "English", line: "Continue in English" },
    spanish: { name: "Español", line: "Continuar en español" },
    night: "Night",
    morning: "Morning",
    party: "PARTY_MODE",
    doors: [
      { id: "trading", title: "The trading desk", line: "His sessions, the names from his streams, his figures.", href: "/trading/" },
      { id: "photography", title: "The photography", line: "His story in his own words, and his personal work.", href: "/photography/" },
      { id: "watch", title: "Watch him live", line: "His YouTube channel, Monday to Friday.", href: "https://www.youtube.com/@TMadeAlex" },
      { id: "stay", title: "Stay here", line: "The front page, from the top.", href: "/" },
    ],
    next: "Next",
    back: "Back",
    done: "Let's go",
    skip: "Skip",
    small: "Unofficial: set up as a gift by a member of his community, not by TMade Alex, and still finding its fit. Nothing here is financial advice. Your choices stay in this browser.",
    again: "Welcome again",
    againShort: "Welcome",
  },

  /* The holding page, shown only if ready is set back to false. */
  holding: {
    title: "A place is being kept here.",
    lines: ["This site waits for TMade Alex.", "Nothing is asked of anyone, and nothing is expected."],
    gift: {
      line: "Unofficial: a member of his community set this place up as a gift. It becomes TMade Alex’s only if TMade Alex takes the keys. TMade Alex decides what stays.",
    },
  },

  /* The page shown for an address that does not exist. */
  notFound: {
    kicker: "404",
    title: "No session at this address",
    line: "The page may have moved, or it was never here.",
    back: "Go to the front page",
    /* The label over the empty session box drawn under it. */
    box: "Out of hours",
  },

  /*
   * The never-lost page. It lists every door of this site: the four pages and the friends page
   * (its words are in friends.ts), his own pages elsewhere, his home on GitHub, and the three windows that open from any page. It lives at
   * /lost/ ("Lost?" in the menu, the phone menu, the status bar and the end note), and a wrong
   * address shows it too, under the words of notFound above. The lines about his pages say only
   * what those pages hold; nothing here is his words.
   */
  lost: {
    href: "/lost/",
    door: "Lost?",
    doorLabel: "Lost? Every door of this site, on one page",
    kicker: "Lost?",
    title: "You are never lost here",
    line: "Every door of this site is on this one page.",
    wrong: "You are not lost. Every door of this site is just below.",
    pages: {
      title: "The pages of this site",
      home: "The front page, from the top.",
      trading: "His sessions, the names from his streams, his figures.",
      photography: "His story in his own words, and his personal work.",
      contact: "Links only, each to a page of his own.",
    },
    his: {
      title: "His own pages",
      intro: "Each one opens a page of his own, away from this site.",
    },
    behind: {
      title: "Behind this site",
      intro: "His home on GitHub, this site's source, and the record of every change made to it.",
    },
    always: {
      title: "On every page",
      intro: "Three windows that open from any page: the ways to support him, the welcome, and the risk note.",
    },
  },

  /* The foot of every page. */
  footer: {
    lines: [
      "Every figure and quotation here is TMade Alex's own, from his public pages, read on 23 November 2026 (his X bio again on 12 December), and links to where it was read. Quotations from videos are as YouTube's automatic captions print them. On the friends page, each line in quotation marks is that person's own, from their own page, with the day it was read.",
      "Nothing on this site is financial advice. Trading futures involves substantial risk of loss.",
      "No cookies, no forms, no tracking. Pictures come from this site, from his own photography site and, for the four video cards, from YouTube; those two see a visit, as any picture server does. The look you choose, and how much the site draws, are remembered by your own browser only: the cookie in the corner is a drawing that shows everything it keeps, and one press there asks the site to keep nothing. Search engines are asked not to list it.",
    ],
  },

  /*
   * The small words on buttons and for screen readers. They rarely need changing.
   * In pictureCount, {n} and {total} are filled in by the site: leave them as they are.
   */
  ui: {
    skip: "Skip to the page",
    menu: "Pages",
    homeWord: "Home",
    openMenu: "Open the menu",
    closeMenu: "Close the menu",
    toTop: "Back to the top",
    jumpBottom: "Jump to the bottom",
    jumpTop: "Back to the top",
    thisPage: "This page",
    riskTitle: "Not financial advice",
    riskLead: "Everything on this site about trading is his own public words and figures, shown for what they are. None of it is advice, and none of it is a promise.",
    riskMore: "The trading page",
    close: "Close",
    scrollCue: "Scroll",
    scrollCueLabel: "Scroll down the page",
    home: "TMade Alex, front page",
    seeIt: "See it",
    openPicture: "Open the picture",
    pictureCount: "Picture {n} of {total}",
    closePicture: "Close the picture",
    previousPicture: "Previous picture",
    nextPicture: "Next picture",
    ownAddress: "My own address",
    network: "Network",
    copyAddress: "Copy address",
    addressCopied: "Address copied",
    supportHow:
      "To send something, paste this address into your own wallet. This page does not connect to a wallet, hold anything or take a payment. Read the address back before you send, because a transfer cannot be undone.",
  },
};
