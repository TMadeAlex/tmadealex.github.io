"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { CodeIcon, CookieIcon, GithubLogoIcon, MapTrifoldIcon, ShieldCheckIcon } from "@phosphor-icons/react";
import type { Session } from "@/data/schedule";
import { occurrences } from "@/lib/sessions";
import WelcomeAgain from "@/components/chrome/WelcomeAgain";
import { openRisk } from "@/components/chrome/RiskWindow";
import { openRemembers } from "@/components/chrome/Remembers";
import { useLocale } from "@/i18n/client";

interface StatusBarProps {
  sessions: Session[];
  days: number[];
  zone: string;
  /** His times as he posts them, shown until the browser knows the visitor's own time. */
  posted: string;
  words: { label: string; next: string; until: string; scheduled: string; risk: string; riskHref: string; in: string; h: string; min: string };
  source: { label: string; short: string; href: string; home: { label: string; short: string; href: string } };
  /** The button that opens the welcome again. */
  welcome: { label: string; short: string };
  /** The never-lost page: every door of the site on one page. */
  lost: { href: string; door: string; label: string };
  /** What the cookie is called: it opens the card that shows what this site remembers. */
  cookie: string;
}

const TICK = 30_000;
const subscribe = (onChange: () => void) => {
  const timer = window.setInterval(onChange, TICK);
  return () => window.clearInterval(timer);
};
const clientNow = () => Math.floor(Date.now() / TICK) * TICK;
const serverNow = () => null;

/**
 * The thin bar fixed at the foot of every page, like the status line of a
 * trading screen: at its left end the cookie, which opens the card that shows
 * what this site remembers; then the next scheduled session in the visitor's own time (or the
 * one scheduled now, and until when), the welcome, the risk line, the never-lost
 * page, his home on GitHub and this site's source there. It says what is
 * scheduled, never that a stream is live.
 */
export default function StatusBar({ sessions, days, zone, posted, words, source, welcome, lost, cookie }: StatusBarProps) {
  const now = useSyncExternalStore(subscribe, clientNow, serverNow);
  /* Days and times in the page's language: Spanish on /es/, the visitor's own otherwise. */
  const dateLocale = useLocale() === "es" ? "es" : undefined;

  let line = posted;
  let current = false;
  if (now !== null) {
    const time = new Intl.DateTimeFormat(dateLocale, { hour: "2-digit", minute: "2-digit" });
    const weekday = new Intl.DateTimeFormat(dateLocale, { weekday: "short" });
    const all = occurrences(now, sessions, days, zone);
    const during = all.find((o) => o.start <= now && o.end > now);
    const coming = all.find((o) => o.start > now);
    if (during) {
      current = true;
      line = `${words.scheduled}: ${during.session.name}, ${words.until} ${time.format(during.end)}`;
    } else if (coming) {
      const minutes = Math.max(1, Math.round((coming.start - now) / 60_000));
      const h = Math.floor(minutes / 60);
      const m = minutes % 60;
      const wait = `${words.in} ${h > 0 ? `${h} ${words.h} ` : ""}${m} ${words.min}`;
      line = `${words.next}: ${coming.session.name}, ${weekday.format(coming.start)} ${time.format(coming.start)} (${wait})`;
    }
  }

  return (
    <aside className="status-bar" aria-label={words.label}>
      {/* The cookie: a drawing with a bite missing. The site sets no cookies; this shows everything it keeps. */}
      <button type="button" className="status-link status-cookie" onClick={openRemembers} aria-label={cookie} title={cookie} aria-haspopup="dialog">
        <CookieIcon weight="duotone" aria-hidden="true" />
      </button>
      <p className="status-session">
        <span className={current ? "status-dot status-dot-now" : "status-dot"} aria-hidden="true" />
        <span className="status-session-text">{line}</span>
      </p>
      <WelcomeAgain label={welcome.label} short={welcome.short} className="status-link status-welcome" />
      <button type="button" className="status-link status-risk" onClick={openRisk} aria-label={words.risk} title={words.risk}>
        <ShieldCheckIcon weight="duotone" aria-hidden="true" />
        <span className="status-risk-word">{words.risk}</span>
      </button>
      <Link href={lost.href} className="status-link status-lost" title={lost.label} aria-label={lost.label}>
        <MapTrifoldIcon weight="duotone" aria-hidden="true" />
        <span className="status-source-word">{lost.door}</span>
      </Link>
      <a href={source.home.href} rel="noopener noreferrer" className="status-link" title={source.home.label} aria-label={source.home.label}>
        <GithubLogoIcon weight="duotone" aria-hidden="true" />
        <span className="status-source-word">{source.home.short}</span>
      </a>
      <a href={source.href} rel="noopener noreferrer" className="status-link" title={source.label} aria-label={source.label}>
        <CodeIcon weight="duotone" aria-hidden="true" />
        <span className="status-source-word">{source.short}</span>
      </a>
    </aside>
  );
}
