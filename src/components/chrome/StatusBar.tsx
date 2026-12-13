"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  CaretLeftIcon,
  CaretRightIcon,
  CodeIcon,
  CookieIcon,
  GithubLogoIcon,
  MapTrifoldIcon,
  PlanetIcon,
  ShieldCheckIcon,
  TreeStructureIcon,
} from "@phosphor-icons/react";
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
  /** His times as he posts them, shown until the browser knows the time. */
  posted: string;
  words: {
    label: string;
    next: string;
    until: string;
    scheduled: string;
    zone: string;
    risk: string;
    riskHref: string;
    in: string;
    h: string;
    min: string;
    more: string;
    back: string;
  };
  source: {
    label: string;
    short: string;
    href: string;
    home: { label: string; short: string; href: string };
    log: { label: string; short: string; href: string };
    map: { label: string; short: string; href: string };
  };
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
 * The thin strip fixed at the foot of every page, like the status line of a trading screen. In the order the
 * three sister sites share: the cookie, which opens the card that shows what this site remembers; the time of
 * day in this site's voice (the next scheduled session, or the one scheduled now and until when, in New York
 * time, his own time zone); Welcome; "Lost?"; What changed (his AstroLog); Map (of his whole home); "Not
 * financial advice"; then GitHub twice, on purpose: the cat for his home there, and </> for this site's source.
 * It says what is scheduled, never that a stream is live.
 *
 * On a screen too narrow for all of it, the links after the time slide sideways: a small arrow on the right
 * while there is more to the right, and one on the left once there is more to the left, each sliding that way.
 * Nothing wraps, and the keyboard reaches every link.
 */
export default function StatusBar({ sessions, days, zone, posted, words, source, welcome, lost, cookie }: StatusBarProps) {
  const now = useSyncExternalStore(subscribe, clientNow, serverNow);
  /* Days and times in the page's language: Spanish on /es/, English otherwise. Always in his time zone. */
  const dateLocale = useLocale() === "es" ? "es" : "en-GB";
  const linksRef = useRef<HTMLDivElement>(null);
  const sessionRef = useRef<HTMLParagraphElement>(null);
  /* Whether there is more of the strip's links out of sight to the left, and to the right. */
  const [more, setMore] = useState({ left: false, right: false });
  /* True when the long form of the time would not fit beside the links: the short form shows instead, whole. */
  const [tight, setTight] = useState(false);

  useEffect(() => {
    const box = linksRef.current;
    if (!box) return;
    const update = () => {
      const left = box.scrollLeft > 2;
      const right = box.scrollLeft + box.clientWidth < box.scrollWidth - 2;
      setMore((was) => (was.left === left && was.right === right ? was : { left, right }));
    };
    update();
    const sized = new ResizeObserver(update);
    sized.observe(box);
    box.addEventListener("scroll", update, { passive: true });
    return () => {
      sized.disconnect();
      box.removeEventListener("scroll", update);
    };
  }, []);

  let line = posted;
  let brief = posted;
  let current = false;
  if (now !== null) {
    const time = new Intl.DateTimeFormat(dateLocale, { hour: "2-digit", minute: "2-digit", timeZone: zone });
    const weekday = new Intl.DateTimeFormat(dateLocale, { weekday: "short", timeZone: zone });
    const all = occurrences(now, sessions, days, zone);
    const during = all.find((o) => o.start <= now && o.end > now);
    const coming = all.find((o) => o.start > now);
    if (during) {
      current = true;
      line = `${words.scheduled}: ${during.session.name}, ${words.until} ${time.format(during.end)} ${words.zone}`;
      brief = `${during.session.short}, ${words.until} ${time.format(during.end)} ET`;
    } else if (coming) {
      const minutes = Math.max(1, Math.round((coming.start - now) / 60_000));
      const h = Math.floor(minutes / 60);
      const m = minutes % 60;
      const wait = `${words.in} ${h > 0 ? `${h} ${words.h} ` : ""}${m} ${words.min}`;
      line = `${words.next}: ${coming.session.name}, ${weekday.format(coming.start)} ${time.format(coming.start)} ${words.zone} (${wait})`;
      brief = `${coming.session.short}, ${weekday.format(coming.start)} ${time.format(coming.start)} ET`;
    }
  }

  useLayoutEffect(() => {
    const p = sessionRef.current;
    const long = p?.querySelector<HTMLElement>(".status-session-long");
    if (!p || !long) return;
    const measure = () => setTight(long.scrollWidth > p.clientWidth - 14);
    measure();
    const sized = new ResizeObserver(measure);
    sized.observe(p);
    return () => sized.disconnect();
  }, [line]);

  /* An arrow slides the links most of their width that way. */
  const slide = (way: 1 | -1) => {
    const box = linksRef.current;
    if (!box) return;
    box.scrollBy({ left: way * Math.max(48, box.clientWidth * 0.75), behavior: "smooth" });
  };

  return (
    <aside className="status-bar" aria-label={words.label}>
      {/* The cookie: a drawing with a bite missing. The site sets no cookies; this shows everything it keeps. */}
      <button type="button" className="status-link status-cookie" onClick={openRemembers} aria-label={cookie} title={cookie} aria-haspopup="dialog">
        <CookieIcon weight="duotone" aria-hidden="true" />
      </button>
      <p ref={sessionRef} className={tight ? "status-session status-session-tight" : "status-session"} title={line}>
        <span className={current ? "status-dot status-dot-now" : "status-dot"} aria-hidden="true" />
        <span className="status-session-text status-session-long">{line}</span>
        <span className="status-session-text status-session-brief" aria-hidden="true">
          {brief}
        </span>
      </p>
      {more.left ? (
        <button type="button" className="status-link status-more status-more-left" onClick={() => slide(-1)} aria-label={words.back} title={words.back} tabIndex={-1}>
          <CaretLeftIcon weight="bold" aria-hidden="true" />
        </button>
      ) : null}
      <div
        ref={linksRef}
        className={`status-links${more.left ? " status-links-left" : ""}${more.right ? " status-links-right" : ""}`}
      >
        <WelcomeAgain label={welcome.label} short={welcome.short} className="status-link status-welcome" />
        <Link href={lost.href} className="status-link status-lost" title={lost.label} aria-label={lost.label}>
          <MapTrifoldIcon weight="duotone" aria-hidden="true" />
          <span className="status-source-word">{lost.door}</span>
        </Link>
        <a href={source.log.href} rel="noopener noreferrer" className="status-link" title={source.log.label} aria-label={source.log.label}>
          <PlanetIcon weight="duotone" aria-hidden="true" />
          <span className="status-wide-word">{source.log.short}</span>
        </a>
        <a href={source.map.href} rel="noopener noreferrer" className="status-link" title={source.map.label} aria-label={source.map.label}>
          <TreeStructureIcon weight="duotone" aria-hidden="true" />
          <span className="status-wide-word">{source.map.short}</span>
        </a>
        <button type="button" className="status-link status-risk" onClick={openRisk} aria-label={words.risk} title={words.risk}>
          <ShieldCheckIcon weight="duotone" aria-hidden="true" />
          <span className="status-risk-word">{words.risk}</span>
        </button>
        <a href={source.home.href} rel="noopener noreferrer" className="status-link" title={source.home.label} aria-label={source.home.label}>
          <GithubLogoIcon weight="duotone" aria-hidden="true" />
          <span className="status-home-word">{source.home.short}</span>
        </a>
        <a href={source.href} rel="noopener noreferrer" className="status-link" title={source.label} aria-label={source.label}>
          <CodeIcon weight="duotone" aria-hidden="true" />
          <span className="status-source-word">{source.short}</span>
        </a>
      </div>
      {more.right ? (
        <button type="button" className="status-link status-more" onClick={() => slide(1)} aria-label={words.more} title={words.more} tabIndex={-1}>
          <CaretRightIcon weight="bold" aria-hidden="true" />
        </button>
      ) : null}
    </aside>
  );
}
