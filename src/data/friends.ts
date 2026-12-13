/*
 * Friends: a page of thanks to the people TMade Alex stands beside.
 *
 * Each friend is a tile in the row: the name set in type, and "Click to discover more". The tile opens a card:
 * the name, one plain line, and that person's own pages, Instagram first, then X, then the rest.
 *
 *   links   pages that person publishes, in the order the card shows them: Instagram first, then X, then the
 *           rest. (Erkan's house comes first on Erkan's card, at Christopher's word of 12 December 2026.) Each is
 *           a link and nothing more: nothing on an Instagram or X page is described or copied here, and no
 *           handle is written out with its dots.
 *   own     one line from a page of their own about what they do, word for word, with the page and the day it
 *           was read there. Never from an Instagram or X page. Leave it out when there is none.
 *   why     why they are on this page. Either a public page that shows the two side by side (named, with the day
 *           it was read), or the word of the member of his community who made this site, with the day it was
 *           given (Christopher, 12 December 2026: "No need to wait for Clay, Ike, Yush, or TradeWellX").
 *
 * Nobody's picture, avatar or logo is copied: a friend is a name set in type. None of their figures is repeated,
 * no code is given, and no link here earns anyone anything. Nothing comes from a message, a moment of a stream
 * or a private server. Where nobody has stated a pronoun, none is used.
 *
 * TO ADD SOMEONE: copy one entry in `people`, change the words, and save. Then give the same `id` its Spanish
 * words in src/data/es/friends.ts. The row, the card, the list it becomes when nothing moves, and the card that
 * opens on the way out all read this list, so nothing else needs touching. Keep the list in the order of the
 * alphabet, by `name`, so that nobody is ranked.
 */

/** A page, and the day it was read. */
export interface Read {
  /** How the link reads. */
  label: string;
  href: string;
  /** The day it was read, as words. */
  readOn: string;
}

/** Which picture sits beside a link on the card. */
export type Place = "instagram" | "x" | "youtube" | "video" | "web";

export interface FriendLink {
  place: Place;
  /** How the link reads on the card. */
  label: string;
  href: string;
  /** Said on the card that opens on the way out: "Zarb's own page, at iamzarb.com." */
  where: string;
}

export interface Friend {
  id: string;
  /** The name on the tile and the card, set in type. */
  name: string;
  /** The name or handle that person publishes under, shown small over the name. */
  as?: string;
  /** One plain line on the card. */
  line: string;
  /** Their own pages, in the order the card shows them. */
  links: FriendLink[];
  /** One line from a page of their own, word for word. On the Spanish pages it stays in English, with `translation` under it. */
  own?: { text: string; translation?: string; source: Read };
  /** Why they are here. With a `source`, a public page shows the two side by side; without one, it is the word of the member who made this site. */
  why: { text: string; source?: Read };
}

const read = "11 December 2026";
const today = "12 December 2026";

/* The video on TMade Alex's channel that names two of the people below among its collaborators. */
const collaborations: Read = {
  label: "His YouTube channel, under Collaborations",
  href: "https://www.youtube.com/@TMadeAlex",
  readOn: read,
};

/* For the four named at the word of the member who made this site. */
const onTheWord = "One of TMade Alex's friends, named here at the word of the member of his community who made this site.";
const word = {
  text: "Named here at the word of the member of his community who made this site, given on 12 December 2026. No public page that shows the two side by side has been read for this page yet.",
};

export const friends = {
  href: "/friends/",
  /* The word in the Explore menu, the foot, the phone menu and the never-lost page, and the line under it there. */
  door: "Friends",
  doorLine: "A page of thanks to the people he stands beside.",

  kicker: "A page of thanks",
  title: "Friends",
  lead: "The people TMade Alex stands beside, each with pages of their own.",
  /* Who is saying thank you. Nothing on this page is said in his name. */
  thanks: "A thank-you from the member of his community who made this site. None of it is said in TMade Alex's name.",
  /* What a search result or a shared link would say. */
  description: "A page of thanks: the people TMade Alex stands beside, each linked to pages that person publishes.",

  people: [
    {
      id: "clay-hodges",
      name: "Clay Hodges",
      line: onTheWord,
      links: [
        { place: "instagram", label: "Instagram", href: "https://www.instagram.com/clay.b.hodges/", where: "Clay Hodges on Instagram." },
      ],
      why: word,
    },
    {
      id: "drooby",
      name: "Drooby",
      as: "@DroobyTrades",
      line: "Makes Relay, an independent tool by TraderMade, and shows how it works on YouTube.",
      links: [
        { place: "youtube", label: "Drooby on YouTube", href: "https://www.youtube.com/@DroobyTrades", where: "Drooby's channel, on YouTube." },
        {
          place: "video",
          label: "The Relay tutorial",
          href: "https://www.youtube.com/watch?v=-9GdVtVc-PE",
          where: "Drooby's video “Relay: Copy Trade Vest & MyFundedPerps From One Place (Full Demo)”, on YouTube.",
        },
        { place: "web", label: "relayperps.app", href: "https://relayperps.app/", where: "Relay, the tool Drooby makes, at relayperps.app." },
      ],
      own: {
        text: "Relay copies every trade across your Vest and MyFundedPerps accounts, the moment you place it.",
        source: { label: "relayperps.app", href: "https://relayperps.app/", readOn: today },
      },
      why: {
        text: "That page says Relay is “an independent tool by TraderMade”, and that it is “Made by @droobytrades”. TraderMade is TMade Alex's community.",
        source: { label: "relayperps.app", href: "https://relayperps.app/", readOn: today },
      },
    },
    {
      id: "erkan",
      name: "Erkan",
      as: "Market Athlete",
      line: "Publishes as Market Athlete, with a house on the web at marketathlete.github.io.",
      links: [
        {
          place: "web",
          label: "marketathlete.github.io",
          href: "https://marketathlete.github.io/",
          where: "the house of Erkan, who publishes as Market Athlete, at marketathlete.github.io.",
        },
        { place: "x", label: "X", href: "https://x.com/market_athlete", where: "Erkan, Market Athlete, on X." },
      ],
      own: {
        text: "Market Athlete bridges financial markets and fitness, empowering success through discipline and growth.",
        source: { label: "marketathlete.github.io", href: "https://marketathlete.github.io/", readOn: read },
      },
      why: {
        /* The bio has a small picture of a microphone before the word TraderMade; it is left off here. */
        text: "Erkan's bio on X reads “Streamer @ TraderMade”. TraderMade is TMade Alex's community.",
        source: { label: "Erkan on X", href: "https://x.com/market_athlete", readOn: read },
      },
    },
    {
      id: "ike",
      name: "Ike",
      line: onTheWord,
      links: [{ place: "instagram", label: "Instagram", href: "https://www.instagram.com/forexike/", where: "Ike on Instagram." }],
      why: word,
    },
    {
      id: "luna-trades",
      name: "LunaTrades",
      as: "@luna_trades_",
      line: "Makes videos on YouTube, and is named among the collaborators of a video on TMade Alex's channel.",
      links: [
        { place: "instagram", label: "Instagram", href: "https://www.instagram.com/luna_trades_/", where: "LunaTrades on Instagram." },
        { place: "youtube", label: "LunaTrades on YouTube", href: "https://www.youtube.com/@luna_trades_", where: "the channel of LunaTrades, on YouTube." },
      ],
      own: {
        text: "Dedicated to documenting my journey to becoming a profitable day trader.",
        source: { label: "LunaTrades on YouTube", href: "https://www.youtube.com/@luna_trades_", readOn: read },
      },
      why: {
        text: "TMade Alex's channel lists a video made with others, “Are Prop Firms Getting Better—or Just More Expensive?”, and names Luna Trades among its collaborators.",
        source: collaborations,
      },
    },
    {
      id: "roblesh",
      name: "Roblesh",
      as: "TradeWellX",
      line: `Publishes as TradeWellX. ${onTheWord}`,
      links: [{ place: "x", label: "X", href: "https://x.com/TradeWellX", where: "TradeWellX, on X." }],
      why: word,
    },
    {
      id: "yush",
      name: "Yush",
      line: onTheWord,
      links: [{ place: "instagram", label: "Instagram", href: "https://www.instagram.com/traderyush_/", where: "Yush on Instagram." }],
      why: word,
    },
    {
      id: "zarb",
      name: "Zarb",
      as: "@iamzarb",
      line: "Zarb's own page, iamzarb.com, offers a group mentorship.",
      links: [
        { place: "instagram", label: "Instagram", href: "https://www.instagram.com/iamzarb_/", where: "Zarb on Instagram." },
        { place: "web", label: "iamzarb.com", href: "https://iamzarb.com/", where: "Zarb's own page, at iamzarb.com." },
      ],
      own: {
        text: "A group mentorship for serious prop firm traders",
        source: { label: "iamzarb.com", href: "https://iamzarb.com/", readOn: read },
      },
      why: {
        text: "TMade Alex's channel lists a video made with others, “Are Prop Firms Getting Better—or Just More Expensive?”, and names @iamzarb among its collaborators.",
        source: collaborations,
      },
    },
  ] as Friend[],

  /*
   * A shout-out, under the row: a partner of TMADE, on the partner's own page (Christopher, 12 December 2026:
   * "TheGexLab gets a shout-out"). One line, with the risk note beside it. That page names his code; nothing here
   * earns anyone anything.
   */
  shout: {
    kicker: "A shout-out",
    name: "TheGexLab",
    line: "TheGexLab keeps a page for TMADE. In its own words:",
    quote: "TMADE has partnered with THEGEXLAB",
    translation: undefined as string | undefined,
    source: { label: "thegexlab.com/tmade", href: "https://www.thegexlab.com/tmade", readOn: today } as Read,
    where: "TheGexLab's page for TMADE, at thegexlab.com/tmade.",
    open: "Open TheGexLab's page",
    note: "That page is TheGexLab's own, and it names his code. This site earns nothing from it. Nothing here is financial advice: trading futures involves substantial risk of loss.",
  },

  /* The row of tiles, the small words on each tile, and the card each tile opens. */
  row: {
    label: "Friends, in a row",
    /* The three buttons under the row. They are not shown when nothing moves by itself. */
    hold: "Hold the row still",
    drift: "Let the row drift",
    earlier: "Back along the row",
    further: "On along the row",
    /* On every tile: "click to discover more" is Christopher's phrase. */
    more: "Click to discover more",
    /* On the card. */
    pages: "Their own pages",
    own: "In their own words",
    why: "Why here",
    read: "read",
    order: "In the order of the alphabet. Nobody is ranked.",
  },

  /* Under the row: how the page is kept, in plain words. */
  note: {
    title: "How this page is kept",
    paragraphs: [
      "Someone is here because a public page shows the two of them side by side, or at the word of the member of his community who made this site. Each card says which, with the day.",
      "A line in quotation marks is from that person's own page, word for word. Their work is theirs to tell, and none of their figures is repeated here. Nothing on an Instagram or X page is described or copied: those are links, and nothing more.",
      "Nobody's picture or logo is copied. A friend is a name set in type, and links to the pages that person publishes.",
      "This page thanks. It does not recommend a person, a course or a tool, and nothing on it earns anyone anything through this site. The one shout-out, TheGexLab's page, names his code, and says so.",
      "Nothing on this site is financial advice. Trading futures involves substantial risk of loss.",
    ],
  },

  /* The card that opens before any link on this page leads away: the same card the desk uses. */
  leave: {
    title: "On the way out",
    line: "You are leaving this site.",
    page: "This opens another page of this site:",
    web: "This opens another website:",
    go: "Go",
    stay: "Stay",
    close: "Close",
    back: "Back",
  },
};

export type Friends = typeof friends;
