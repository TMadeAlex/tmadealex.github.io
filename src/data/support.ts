/*
 * Support: the one list behind both the Support window (opened from the button at the top of every page and from
 * the foot of every page) and the Support page (/support/, and /es/support/). One component draws it for both.
 *
 * It lists the ways TMade Alex already offers, each on a page of his own, with
 * his own words beside them. It takes no payment, holds nothing, connects to no
 * wallet and loads nothing from elsewhere. Every step happens on his pages.
 *
 * The crypto part shows an address only once supportAddress and supportNetwork
 * in site.ts are both filled in. Only Alex can supply them; no helper ever does.
 */

import type { Quote } from "./sources";

export interface SupportWay {
  /** A short name with no spaces. */
  id: string;
  /** Which icon sits beside it: "watch", "join" or "code". */
  icon: "watch" | "join" | "code";
  /** Where it is, in a word, over the title. */
  place: string;
  title: string;
  /** One plain sentence. */
  text: string;
  /** Optional: his own words, with where they were read. */
  quote?: Quote;
  /** A link to his page, or (for his code) the code itself, with a button to copy it. */
  action: { kind: "link"; label: string; href: string } | { kind: "copy"; code: string };
}

export const support = {
  /* The page that shows the same list. */
  href: "/support/",
  /* The button at the top of every page, and the link in the foot. */
  button: "Support",
  kicker: "Support",
  title: "Back TMade Alex",
  lead: "The ways he already offers, each on a page of his own. Nothing on this site takes a payment.",

  ways: [
    {
      id: "watch",
      icon: "watch",
      place: "YouTube",
      title: "Watch him trade live",
      text: "Monday to Friday, on his channel: the New York AM Session and the Asia Session.",
      quote: { text: "Trade futures with confidence.", source: "youtube" },
      action: { kind: "link", label: "His channel", href: "https://www.youtube.com/@TMadeAlex" },
    },
    {
      id: "join",
      icon: "join",
      place: "Whop",
      title: "Join TRADERMADE",
      text: "His community, with a free tier and a paid plan. Joining and payment happen on Whop.",
      quote: { text: "Limited access to our Discord community", source: "whopFreeTier" },
      action: { kind: "link", label: "TRADERMADE on Whop", href: "https://whop.com/tradermade/" },
    },
    {
      /*
       * Deals of any kind he publishes himself, not only with prop firms (Christopher, 12 December 2026: "sometimes it
       * worked for other deals like TradeCopia and such too"). Only his own words are quoted, and no deal is named
       * here that he has not published.
       */
      id: "code",
      icon: "code",
      place: "His code",
      title: "Deals he publishes",
      text: "Prop firms and other deals, as he names them on his own pages. His stream descriptions say:",
      quote: { text: "Prop firm deals: use code TMADE", source: "streamDescriptions" },
      action: { kind: "copy", code: "TMADE" },
    },
  ] as SupportWay[],

  crypto: {
    place: "Crypto",
    title: "Straight from your own wallet",
    /* Shown while no address is set. */
    waiting:
      "When TMade Alex adds a wallet address of his own, it appears here with a button to copy it. Until then there is nothing to send to.",
  },

  /* The small print at the foot of the list. */
  foot: "This site sells nothing, holds nothing and connects to no wallet. No link here earns the person who set it up anything. Nothing here is financial advice.",

  /* Words on buttons, and for screen readers. */
  ui: {
    close: "Close",
    copyCode: "Copy the code",
    codeCopied: "Code copied",
  },
};
