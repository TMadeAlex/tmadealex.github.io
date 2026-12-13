/*
 * The trading page. His sessions, the names used on his streams (named only:
 * how they work is taught where he teaches), and lower down, his figures, his
 * code and his sponsors, one line each, with his own risk note beside them.
 *
 * Every entry names where it was read (see sources.ts). Nothing is rounded,
 * inferred or promised.
 */

import type { Cited, Quote } from "./sources";

export interface StreamName {
  /** A short name with no spaces. */
  id: string;
  /** The name as it is said or written. */
  name: string;
  /** Where it is heard, in a few words. */
  heard: string;
  /** The line it comes from, his or his channel's. Left out while no public page of his has one: none is made up. */
  line?: string;
  /** On the Spanish pages: a translation of the line, shown under it. */
  translation?: string;
  /** Only for a name with no line yet: one plain sentence saying so, shown where the line would be. */
  note?: string;
  /** Where the line was read. Left out with the line. */
  cite?: Cited;
}

export interface Figure {
  id: string;
  /** What the line is, in a word or two. */
  label: string;
  /** The figure or the words, exactly as published. */
  value: string;
  /** On the Spanish pages: a translation of the value, which stays in his own words. */
  translation?: string;
  /** Optional: one plain sentence under it. */
  note?: string;
  cites: Cited[];
}

export const trading = {
  title: "Trading",
  lead: { text: "Trade futures with confidence.", source: "youtube" } as Quote,

  /*
   * The trading screen at the top of the page: his desk, as a picture. The
   * chart on it is made up by the site and moves for show. It is not market
   * data and not his trades, and the screen says so where the chart is.
   */
  desk: {
    label: "His desk, drawn as a trading screen",
    brand: "TMADE",
    eastern: "New York",
    yours: "Your time",
    chartLabel: "Chart",
    illustration: "Illustration",
    illustrationLong:
      "A made-up price chart drawn by this page for decoration: moving candles and an average line over his posted session window. It is not market data and not his trades.",
    axis: "Change since the window opens, made up",
    average: "VWAP",
    namesTitle: "On his stream",
    namesNote: "Named here only. How each works is taught live.",
    taught: "Taught live on YouTube and in TRADERMADE",
    figuresTitle: "As he states it",
    sessionsTitle: "Sessions",
    riskTitle: "Risk",
    tape: "His words",
    /* The boot lines that type in above the desk while it rises into place. "Pull up" is his. */
    approach: {
      title: "Pulling up to the desk",
      lines: ["NQ + ES", "NY AM 9–11:30 ET · Asia 8–10pm ET", "Charts, names, figures"],
      ready: "Ready",
    },
    /* The red pill and the blue pill: how the made-up chart and the rain of numbers are coloured. */
    pills: {
      label: "Choose a pill",
      blue: "Blue pill",
      red: "Red pill",
      blueLine: "His colours: cyan on night",
      redLine: "The market's own: green and red",
    },
  },

  /*
   * The chair, at the end of the page: a desk drawn for this page, seen from the
   * seat. It is not a picture of his own desk. Every object on it opens something
   * this site already has, and says what in `label` (on the object) and `line`
   * (when it is pointed at or chosen). The chart on its screens is made up, as
   * everywhere on this page, and says so.
   */
  chair: {
    title: "Pull up a chair",
    intro: "His desk as it looks from the seat: drawn for this page, not a picture of his own. Everything on it opens a part of this site, or answers when you play with it.",
    label: "A trading desk drawn for this page, seen from the chair",
    madeUp: "Made up",
    note: "Every candle on these screens is made up by this page. None of it is market data or a trade of his.",
    /* The seven that open something come first; the five after them are only for play. */
    objects: {
      screen: { label: "The replay, full screen", line: "The four screens in the middle: a made-up candle replay, the same at five to one, the tape, and New York's time and yours." },
      sessions: { label: "His sessions", line: "The screen on the right: his two sessions, in your own time." },
      names: { label: "Names from his streams", line: "The screen on the left: the names you will hear on stream." },
      notebook: { label: "His figures", line: "The notebook: his figures in his own words, with the risk note." },
      mic: { label: "Watch him live", line: "The microphone: his YouTube channel, Monday to Friday. Drag it to swing its arm." },
      camera: { label: "His photography", line: "The camera over the screens: his photography, on this site." },
      phone: { label: "His links", line: "The phone: every link to a page of his own." },
      chair: { label: "Turn the chair", line: "The chair: drag it, or press it, to turn and look round the desk." },
      keyboard: { label: "The keyboard", line: "The keyboard: press its keys. The arrow keys step the replay, the space bar plays it, L goes live." },
      mouse: { label: "The mouse", line: "The mouse: slide it across the mat to scrub the replay." },
      laptop: { label: "The laptop", line: "The laptop: open or close its lid." },
      lamp: { label: "The softbox", line: "The softbox on its stand: turn its light off and on." },
    },
    /* The panel that comes first, before any object leads away from the desk. */
    leave: {
      line: "You are leaving the desk.",
      page: "This opens another page of this site:",
      web: "This opens another website:",
      go: "Go",
      stay: "Stay",
    },
    where: {
      mic: "his YouTube channel, on YouTube.",
      camera: "the photography page.",
      phone: "the contact page, with every link to a page of his own.",
    },
    /* The candle replay on the four screens in the middle, and its controls under the desk. All of it made up. */
    replay: {
      label: "The replay",
      back: "Back one candle",
      forward: "Forward one candle",
      play: "Play",
      pause: "Pause",
      live: "Live",
      position: "Where the replay stands",
      at: "Candle {n} of {total}",
      now: "Live: the newest candle, still forming",
      note: "Made up by this page. Drag across the screens or slide the mouse to go back through it; Live brings back the newest candle.",
    },
    /* The small words on the screens themselves. */
    screens: { live: "Live", replay: "Replay", slower: "Five to one", tape: "The tape", candle: "Candle {n}" },
    toggles: {
      lidOpen: "Open the laptop",
      lidClose: "Close the laptop",
      lampOn: "Turn the softbox on",
      lampOff: "Turn the softbox off",
    },
    back: "Back to the chair",
    /* Said over the desk only if it stays slow to draw even at its fewest pixels. Nothing changes until a button is pressed. */
    slow: {
      line: "This device is drawing the desk slowly.",
      lighter: "Draw it lighter",
      still: "Show the drawing",
      keep: "Keep it as it is",
    },
  },

  intro: {
    title: "The trader",
    text: "He trades NQ and ES futures live, Monday to Friday. In his own words, the kind of trader he is:",
    quotes: [
      { text: "I think I just love scalping.", source: "alphas", at: 1174 },
      { text: "I want to show up, do the same thing every day.", source: "alphas", at: 2890 },
    ] as Quote[],
  },

  sessions: {
    title: "The sessions",
    text: "Two a day, as his stream titles name them. The times below are in your own time.",
  },

  names: {
    title: "Names you will hear on stream",
    text: "His streams have their own words. This page only names them. What they mean is taught live on YouTube and in TRADERMADE.",
    list: [
      {
        /*
         * Named by the stream it was heard on, not by an hour: that stream's title says New York AM, but nothing
         * public read so far says which hour the lunchbox belongs to, so this line does not say one either.
         */
        id: "lunchbox",
        name: "Lunchbox",
        heard: "Heard on his New York stream of 19 Nov",
        line: "It's part of the lunchbox strategy, right?",
        cite: { source: "streamNyAm", at: 12619 },
      },
      {
        id: "sushi-box",
        name: "Sushi Box",
        heard: "A name used on his channel's Asia Session",
        line: "So, we're still inside Sushi Box.",
        cite: { source: "streamAsia", at: 1424 },
      },
      {
        /*
         * A name from his community, added at Christopher's word (3 Dec 2026): "Alex can fill it in later". No
         * public page read so far names it: not his channel or posts, and not the two TMADE extensions' Chrome
         * Web Store listings, which name "Lunch Box [TMADE]" and "Boxes [TMADE]" but no breakfast box (both read
         * 3 December 2026). So it has no line and no citation, and none is made up. When Alex publishes a line
         * of his own about it, put it in `line` with its `cite` (and its Spanish in es/trading.ts), and take
         * out `note`.
         */
        id: "breakfast-box",
        name: "Breakfast Box",
        heard: "A name from his community",
        note: "No public page of his read so far names it, so there is no quotation here. His own line is kept for him.",
      },
      {
        id: "vwap",
        name: "VWAP",
        heard: "ALPHAS interview",
        line: "Number two is trade with VWAP.",
        cite: { source: "alphas", at: 830 },
      },
      {
        id: "continuations",
        name: "Continuations",
        heard: "ALPHAS interview",
        line: "I stopped trying to catch reversals. I'm trading continuations.",
        cite: { source: "alphas", at: 694 },
      },
      {
        id: "po3",
        name: "The 10AM PO3",
        heard: "His Instagram",
        line: "a beautiful trade off the 10AM PO3, confirmed with orderflow.",
        cite: { source: "instagramPo3" },
      },
      {
        id: "base-hits",
        name: "Base hits",
        heard: "ALPHAS interview",
        line: "I'm a base hits kind of guy.",
        cite: { source: "alphas", at: 2890 },
      },
    ] as StreamName[],
  },

  host: {
    title: "On the other side of the desk",
    text: "He hosts too: Meet the Trader, on FundedNext's YouTube channel, where he talks with other traders about their road.",
    quote: {
      text: "All right, fam, welcome to the show. Welcome to Meet the Traders.",
      source: "meetTheTrader",
      at: 28,
    } as Quote,

    /*
     * Elsewhere: a video on another channel where he sits on the other side of the desk. Its title, its channel,
     * its day and its link, and nothing else: no quotation from it, no figure, nothing about the channel beyond the
     * title.
     *
     * Kathy Lien on Prop Firm Match: the video's page (read 12 December 2026) names the one who sits down with her
     * only as "Alex". That it is TMade Alex is Christopher's word of 12 December 2026, who watched it. The page
     * below says so in its own way: the site does not name the member who made it.
     */
    elsewhere: {
      title: "Elsewhere",
      list: [
        {
          id: "pfm-kathy-lien",
          title: "From JP Morgan to Prop Firm Match CEO: Kathy Lien Explains What is Next for PFM",
          translation: undefined as string | undefined,
          channel: "Prop Firm Match",
          day: "12 December 2026",
          href: "https://www.youtube.com/watch?v=8oHY1_wMNZI",
          note: "On YouTube. The video's page names him “Alex”; that it is TMade Alex is the word of the member of his community who made this site, who watched it, given on 12 December 2026.",
        },
      ],
      open: "Watch it on YouTube",
    },
  },

  community: {
    title: "TRADERMADE",
    text: "His community, on Whop. He has said where the name came from:",
    quote: {
      text: "I'm not even a golfer, but I just figured that people that trade like golf, and Tailor Made is like a big brand, so I figured Trader Made sounded like it would click",
      source: "alphas",
      at: 984,
    } as Quote,
    tiers: [
      { label: "TMADE Free Tier", value: "Limited access to our Discord community", cite: { source: "whopFreeTier" } as Cited },
      {
        label: "The paid plan",
        value: "Upgrade to a paid plan for full trading insights and exclusive content.",
        cite: { source: "whopFreeTier" } as Cited,
      },
    ] as { label: string; value: string; translation?: string; cite: Cited }[],
    note: "Joining, plans and payment all happen on Whop. This site sells nothing.",
    action: { label: "TRADERMADE on Whop", href: "https://whop.com/tradermade/" },
  },

  /*
   * A free Chrome extension made in his community: Relay. Not his: its listing names its maker, @DroobyTrades from
   * TraderMade. Every word in quotation marks, and the maker's and the "not official" lines, are the listing's own,
   * read on its Chrome Web Store page on 12 December 2026. No discount code is repeated here, and no picture from
   * the store is shown.
   *
   * Until 12 December 2026 this section showed two extensions by the same maker, "TMADE x My Funded Perps Hub and
   * Copy Trader" and "TMADE Vest Account Hub and Copy Trader" (both read 3 December 2026). They are one tool now,
   * named Relay: the Vest hub's listing is Relay's, and the My Funded Perps hub's listing says "TMADE x My Funded
   * Perps Hub is now RELAY" (Christopher, 12 December 2026: "Relay is the new name of the combined extensions").
   */
  tools: {
    title: "A free tool",
    text: "A Chrome extension from TraderMade, free, as its listing says. This site only points to it.",
    warning: "It copies real orders between trading accounts. Read its listing in full before you install anything.",
    kind: "Free Chrome extension",
    list: [
      {
        id: "relay",
        name: "RELAY",
        line: "Copy every trade across your Vest and MyFundedPerps accounts. One trade, every account.",
        maker: "It is an independent tool made by @DroobyTrades from TraderMade.",
        official: "It is not an official product of Vest or MyFundedPerps and is not affiliated with either firm.",
        href: "https://chromewebstore.google.com/detail/tmade-vest-account-hub-an/aamppkmjapgidepnpcllndndndcapmic",
      },
    ] as { id: string; name: string; line: string; translation?: string; maker: string; official: string; href: string }[],
    /* Said under the tool: where the two older names went. The words in quotation marks are the older listing's own. */
    renamed: {
      text: "Relay is the new name of the two TMADE hubs this page showed before. The older listing says so itself:",
      quote: "TMADE x My Funded Perps Hub is now RELAY",
      translation: undefined as string | undefined,
    },
    link: "Its listing on the Chrome Web Store",
    /* Said under each one: everything above it is the listing's own word. */
    read: "As its listing says, read 12 December 2026",
    risk: "Nothing on this site is financial advice. Trading futures involves substantial risk of loss.",
    riskLink: "The risk note",
  },

  figures: {
    title: "As he states it",
    text: "One line each, in his own words, with where each was read.",
    list: [
      {
        id: "payouts",
        label: "Payouts",
        value: "$185k in payouts",
        cites: [{ source: "xBio" }, { source: "instagramBio" }],
      },
      {
        id: "code",
        label: "His code",
        value: "Prop firm deals: use code TMADE",
        cites: [{ source: "streamDescriptions" }],
      },
      {
        id: "sponsors",
        label: "Sponsors",
        value: "Vest, E8, Top One Futures, Lucid and Tradeify",
        note: "Thanked on his stream as sponsors, among others. The names are spelled as the automatic captions print them.",
        cites: [
          { source: "streamNyAm", at: 7832 },
          { source: "streamNyAm", at: 14381 },
        ],
      },
    ] as Figure[],
  },

  risk: {
    title: "Risk",
    /* His own disclaimer, word for word, from his stream descriptions. */
    his: {
      text: "This stream is for educational and entertainment purposes only and is not financial advice. Trading futures involves substantial risk of loss and is not suitable for every investor. Past performance does not guarantee future results.",
      source: "streamDescriptions",
    } as Quote,
    plain:
      "The figures above are his own, as he published them. They are not a promise of anyone's results. No link on this site earns the person who set it up anything.",
    rule: {
      text: "every trader when they enter a position should know where their stop has to go.",
      source: "alphas",
      at: 1501,
    } as Quote,
  },
};
