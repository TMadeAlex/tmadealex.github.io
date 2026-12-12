/*
 * Friends: a page of thanks to the people TMade Alex stands beside in public.
 *
 * Someone is on this page by three things, and nothing else:
 *   page    a page that person publishes themselves. It is the link on their tile.
 *   own     one line from a page of their own about what they do, word for word, with the page and the day it
 *           was read there. A line may be cut at its own words. Leave `own` out when no line could be read.
 *   beside  one plain line saying where a public page shows the two side by side, with that page and the day
 *           it was read.
 * Nobody's picture, avatar or logo is copied: a friend is a name set in type. None of their figures is repeated,
 * no code is given, and no link here earns anyone anything. Nothing comes from a message, a moment of a stream
 * or a private server. A name with no public page that shows the two side by side is not added: it waits.
 *
 * TO ADD SOMEONE: copy one entry in `people`, change the words, and save. Then give the same `id` its Spanish
 * words in src/data/es/friends.ts. The row, the list it becomes when nothing moves, and the card that opens on
 * the way out all read this list, so nothing else needs touching. Keep the list in the order of the alphabet, by
 * `name`, so that nobody is ranked.
 *
 * Every page below was read as it is served, without signing in, on 11 December 2026.
 */

/** A page, and the day it was read. */
export interface Read {
  /** How the link reads on the tile. */
  label: string;
  href: string;
  /** The day it was read, as words. */
  readOn: string;
}

export interface Friend {
  id: string;
  /** The name on the tile, set in type. */
  name: string;
  /** The name or handle that person publishes under, shown small over the name. */
  as?: string;
  /** A page that person publishes. `where` is said on the card that opens on the way out: "Zarb's own page, at iamzarb.com." */
  page: { label: string; href: string; where: string };
  /** One line from a page of their own, word for word. On the Spanish pages it stays in English, with `translation` under it. */
  own?: { text: string; translation?: string; source: Read };
  /** Where a public page shows the two side by side. */
  beside: { text: string; source: Read };
}

const read = "11 December 2026";

/* The video on TMade Alex's channel that names two of the people below among its collaborators. */
const collaborations: Read = {
  label: "His YouTube channel, under Collaborations",
  href: "https://www.youtube.com/@TMadeAlex",
  readOn: read,
};

export const friends = {
  href: "/friends/",
  /* The word in the foot, in the phone menu and on the never-lost page, and the line under it there. */
  door: "Friends",
  doorLine: "A page of thanks to the people he stands beside.",

  kicker: "A page of thanks",
  title: "Friends",
  lead: "The people TMade Alex stands beside in public, each on a page of their own.",
  /* Who is saying thank you. Nothing on this page is said in his name. */
  thanks: "A thank-you from the member of his community who made this site. None of it is said in TMade Alex's name.",
  /* What a search result or a shared link would say. */
  description: "A page of thanks: the people TMade Alex stands beside in public, each linked to a page that person publishes.",

  people: [
    {
      id: "drooby",
      name: "Drooby",
      as: "@DroobyTrades",
      page: { label: "relayperps.app", href: "https://relayperps.app/", where: "Relay, the tool Drooby makes, at relayperps.app." },
      own: {
        text: "Relay copies every trade across your Vest and MyFundedPerps accounts, the moment you place it.",
        source: { label: "relayperps.app", href: "https://relayperps.app/", readOn: read },
      },
      beside: {
        text: "That page says Relay is “an independent tool by TraderMade”, and that it is “Made by @droobytrades”. TraderMade is TMade Alex's community.",
        source: { label: "relayperps.app", href: "https://relayperps.app/", readOn: read },
      },
    },
    {
      id: "erkan",
      name: "Erkan",
      as: "Market Athlete",
      page: {
        label: "marketathlete.github.io",
        href: "https://marketathlete.github.io/",
        where: "the house of Erkan, who publishes as Market Athlete, at marketathlete.github.io.",
      },
      own: {
        text: "Market Athlete bridges financial markets and fitness, empowering success through discipline and growth.",
        source: { label: "marketathlete.github.io", href: "https://marketathlete.github.io/", readOn: read },
      },
      beside: {
        /* The bio has a small picture of a microphone before the word TraderMade; it is left off here. */
        text: "Erkan's bio on X reads “Streamer @ TraderMade”. TraderMade is TMade Alex's community.",
        source: { label: "Erkan on X", href: "https://x.com/market_athlete", readOn: read },
      },
    },
    {
      id: "luna-trades",
      name: "Luna Trades",
      as: "@luna_trades_",
      page: {
        label: "Luna Trades on YouTube",
        href: "https://www.youtube.com/@luna_trades_",
        where: "the channel of Luna Trades, on YouTube.",
      },
      own: {
        text: "Dedicated to documenting my journey to becoming a profitable day trader.",
        source: { label: "Luna Trades on YouTube", href: "https://www.youtube.com/@luna_trades_", readOn: read },
      },
      beside: {
        text: "TMade Alex's channel lists a video made with others, “Are Prop Firms Getting Better—or Just More Expensive?”, and names Luna Trades among its collaborators.",
        source: collaborations,
      },
    },
    {
      id: "zarb",
      name: "Zarb",
      as: "@iamzarb",
      page: { label: "iamzarb.com", href: "https://iamzarb.com/", where: "Zarb's own page, at iamzarb.com." },
      own: {
        text: "A group mentorship for serious prop firm traders",
        source: { label: "iamzarb.com", href: "https://iamzarb.com/", readOn: read },
      },
      beside: {
        text: "TMade Alex's channel lists a video made with others, “Are Prop Firms Getting Better—or Just More Expensive?”, and names @iamzarb among its collaborators.",
        source: collaborations,
      },
    },
  ] as Friend[],

  /* The row of tiles, and the small words on each tile. */
  row: {
    label: "Friends, in a row",
    /* The three buttons under the row. They are not shown when nothing moves by itself. */
    hold: "Hold the row still",
    drift: "Let the row drift",
    earlier: "Back along the row",
    further: "On along the row",
    own: "In their own words",
    beside: "Beside TMade Alex",
    open: "Open",
    read: "read",
    order: "In the order of the alphabet. Nobody is ranked.",
  },

  /* Under the row: how the page is kept, in plain words. */
  note: {
    title: "How this page is kept",
    paragraphs: [
      "Someone is here because a public page shows the two of them side by side. That page is named on their tile, with the day it was read.",
      "A line in quotation marks is from that person's own page, word for word. Their work is theirs to tell, and none of their figures is repeated here.",
      "Nobody's picture or logo is copied. A friend is a name set in type, and a link to the page that person publishes.",
      "This page thanks. It does not recommend a person, a course or a tool. No link on it carries a code, and none earns anyone anything through this site.",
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
