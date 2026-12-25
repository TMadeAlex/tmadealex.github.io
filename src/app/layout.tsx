import type { CSSProperties, ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Poppins } from "next/font/google";
import GiftLine from "@/components/GiftLine";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Providers from "@/components/chrome/Providers";
import ScrollProgress from "@/components/chrome/ScrollProgress";
import CursorCandles from "@/components/fx/CursorCandles";
import ArrivalKit from "@/components/chrome/ArrivalKit";
import RiskWindow from "@/components/chrome/RiskWindow";
import type { RiskWords } from "@/components/chrome/RiskWindow";
import RemembersWindow from "@/components/chrome/Remembers";
import type { Locale } from "@/i18n/config";
import { ByLocale, HtmlLang } from "@/i18n/client";
import { content } from "@/data";
import { lookScript } from "@/lib/look";
import { shareMetadata } from "@/lib/share";
import { site } from "@/data/site";
import "./globals.css";
import { at, base } from "@/lib/base";
import { PHONE_ICON } from "@/data/phone-icon";

/*
 * The two typefaces of his TRADERMADE art: a round geometric sans for words, and
 * a monospace for the small spaced lines and the trading screens. Both are
 * downloaded once, when the site is built, and then served from this site
 * itself. A visitor's browser never asks another server for them.
 */
const sans = Poppins({
  variable: "--font-sans-face",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-mono-face",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.ready ? { default: site.name, template: `%s | ${site.name}` } : site.organisation,
  description: site.ready ? site.description : site.holding.title,
  /*
   * Search engines: the switch is `indexable` in src/data/site.ts. A shared link still shows its preview.
   * A build served from a folder (the preview, an earlier version) is never for listing, whatever the switch says.
   */
  robots: site.indexable && !base ? { index: true, follow: true } : { index: false, follow: false },
  /*
   * His mark as an icon, served from this site: the drawings with a clear ground (public/marks/; PROVENANCE.md
   * says where they came from). Each has two forms, deep teal letters for a light ground and white letters for a
   * dark one, and the browser is told which to take by its own light or dark setting (`media`). In a browser tab,
   * 16 to 32 px, only the short "TA." can be read, so the tab gets that; from 180 px up, phones and apps get
   * "TMade" over "Alex.". The PNGs are drawn from those files by scripts/make-share-cards.py. The three drawings
   * of his name, and where each one sits (the menu, the foot, the cards a shared link shows), are in
   * src/data/marks.ts.
   */
  icons: {
    icon: [
      /* One SVG holding both forms, which picks one itself: Firefox reads that, though it skips `media` below. */
      { url: at("/marks/tmade-alex-ta-clear-light-or-dark.svg"), type: "image/svg+xml" },
      { url: at("/marks/tmade-alex-ta-clear-on-light.svg"), type: "image/svg+xml", media: "(prefers-color-scheme: light)" },
      { url: at("/marks/tmade-alex-ta-clear-on-dark.svg"), type: "image/svg+xml", media: "(prefers-color-scheme: dark)" },
      { url: at("/icon-32.png"), sizes: "32x32", type: "image/png", media: "(prefers-color-scheme: light)" },
      { url: at("/icon-32-on-dark.png"), sizes: "32x32", type: "image/png", media: "(prefers-color-scheme: dark)" },
      { url: at("/icon-512.png"), sizes: "512x512", type: "image/png", media: "(prefers-color-scheme: light)" },
      { url: at("/icon-512-on-dark.png"), sizes: "512x512", type: "image/png", media: "(prefers-color-scheme: dark)" },
    ],
    /* A phone's home screen: "TMade" over "Alex." on its own ground, filled to the edges, so neither iOS (which
       paints a clear ground black) nor Android (which sets it on white) changes it. Which form is live is one word,
       PHONE_ICON in src/data/phone-icon.ts; the manifest (src/app/manifest.ts) follows the same word. */
    apple: [{ url: at(`/apple-touch-icon-${PHONE_ICON}.png`), sizes: "180x180", type: "image/png" }],
  },
  referrer: "no-referrer",
  ...(site.ready ? shareMetadata("home", site.name) : {}),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark light",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: site.tone.deep },
    { media: "(prefers-color-scheme: light)", color: "#d5eaec" },
  ],
};

/* The Spanish words of the parts every page shares (src/data/es/site.ts). */
const es = content("es").site;

/* What the risk window says, in one language: his disclaimer and his rule, the site's plain note, the footer's line. */
function riskWords(locale: Locale): RiskWords {
  const { site: words, trading } = content(locale);
  return {
    title: words.ui.riskTitle,
    lead: words.ui.riskLead,
    his: trading.risk.his,
    plain: trading.risk.plain,
    rule: trading.risk.rule,
    line: words.footer.lines[1],
    more: words.ui.riskMore,
    close: words.ui.close,
    jump: { bottom: words.ui.jumpBottom, top: words.ui.jumpTop },
  };
}

/* The colour family, handed to the stylesheet as six values. */
const tone = {
  "--tone-primary": site.tone.primary,
  "--tone-deep": site.tone.deep,
  "--tone-mid": site.tone.mid,
  "--tone-tint": site.tone.tint,
  "--tone-on-dark": site.tone.onDark,
  "--tone-on-dark-soft": site.tone.onDarkSoft,
} as CSSProperties;

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    /* The look (night or morning) is set on <html> by the script below before the page is drawn, so React is told not to mind it. */
    <html
      lang={site.language}
      data-theme="night"
      className={`${sans.variable} ${mono.variable} antialiased`}
      style={tone}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: lookScript }} />
      </head>
      <body className="site">
        <a href="#main" className="skip-link">
          {site.ui.skip}
        </a>
        <div className="backdrop" aria-hidden="true">
          <span className="backdrop-glow backdrop-glow-a" />
          <span className="backdrop-glow backdrop-glow-b" />
          <span className="backdrop-grain" />
        </div>
        <Providers partyWords={{ en: site.party, es: es.party }}>
          <HtmlLang en={site.language} />
          <SiteHeader />
          {site.ready ? (
            <ByLocale
              en={<ScrollProgress label={site.ui.toTop} foot={site.ui.jumpBottom} cue={{ word: site.ui.scrollCue, label: site.ui.scrollCueLabel }} />}
              es={<ScrollProgress label={es.ui.toTop} foot={es.ui.jumpBottom} cue={{ word: es.ui.scrollCue, label: es.ui.scrollCueLabel }} />}
            />
          ) : null}
          <main id="main" className="site-main" tabIndex={-1}>
            {site.ready ? (
              <ByLocale
                en={<GiftLine locale="en" />}
                es={
                  <>
                    <GiftLine locale="es" />
                    <p className="frame translation-note" lang="es">
                      {es.languages.note}
                    </p>
                  </>
                }
              />
            ) : null}
            {children}
          </main>
          <SiteFooter />
          {site.ready ? <CursorCandles /> : null}
          {site.ready ? <ArrivalKit words={{ en: site.arrival, es: es.arrival }} graphics={{ en: site.graphics, es: es.graphics }} /> : null}
          {site.ready ? <RiskWindow words={{ en: riskWords("en"), es: riskWords("es") }} /> : null}
          {site.ready ? <RemembersWindow words={{ en: content("en").remembers, es: content("es").remembers }} /> : null}
        </Providers>
      </body>
    </html>
  );
}
