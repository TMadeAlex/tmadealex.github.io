"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ApertureIcon,
  ChartLineUpIcon,
  ChatsCircleIcon,
  ClockCounterClockwiseIcon,
  CodeIcon,
  GithubLogoIcon,
  HandHeartIcon,
  HouseIcon,
  MapTrifoldIcon,
  PlanetIcon,
  ShieldCheckIcon,
  TreeStructureIcon,
} from "@phosphor-icons/react";
import type { NavLink } from "@/data/site";
import WelcomeAgain from "@/components/chrome/WelcomeAgain";
import { openRisk } from "@/components/chrome/RiskWindow";
import SupportLink from "@/components/support/SupportLink";
import { localizeHref } from "@/i18n/config";
import type { Locale } from "@/i18n/config";

const icons = { trading: ChartLineUpIcon, photography: ApertureIcon, contact: ChatsCircleIcon };

interface FooterNavProps {
  locale: Locale;
  homeLabel: string;
  links: NavLink[];
  github: {
    home: { label: string; href: string };
    source: { label: string; href: string };
    log: { short: string; href: string };
    map: { short: string; href: string };
  };
  /** The earlier versions of this site: always here while their list is linked (earlier.ts). */
  earlier: { href: string; label: string } | null;
  risk: string;
  welcome: string;
  /** The never-lost page: every door of the site on one page. */
  lost: { href: string; door: string };
  /** The friends page: a page of thanks to the people he stands beside. */
  friends: { href: string; door: string };
  /** Support: opens the same window as the button at the top; without JavaScript, the page. */
  support: { href: string; label: string };
}

/**
 * The links at the very end of each page, each with its picture, the page you are on lit, as the menu at the top
 * lights it: the pages, Support, the friends page and the never-lost page; then this site as it was (the earlier
 * versions), what changed (his AstroLog) and the map of his home; then GitHub twice, on purpose: the cat for his
 * home there and </> for this site's source; the risk window, and the welcome.
 */
export default function FooterNav({ locale, homeLabel, links, github, risk, welcome, lost, friends, support, earlier }: FooterNavProps) {
  const pathname = usePathname();
  const here = pathname.endsWith("/") ? pathname : `${pathname}/`;
  const pages = [{ href: "/", label: homeLabel, icon: null }, ...links].map((link) => ({
    ...link,
    href: localizeHref(locale, link.href),
  }));
  const lostHref = localizeHref(locale, lost.href);
  const friendsHref = localizeHref(locale, friends.href);
  const earlierHref = earlier ? localizeHref(locale, earlier.href) : null;

  return (
    <ul className="footer-nav">
      {pages.map((link) => {
        const Icon = link.icon ? icons[link.icon] : HouseIcon;
        const current = here === link.href;
        return (
          <li key={link.href}>
            <Link href={link.href} aria-current={current ? "page" : undefined} className="footer-link">
              <Icon weight="duotone" aria-hidden="true" />
              {link.label}
            </Link>
          </li>
        );
      })}
      <li>
        <SupportLink href={localizeHref(locale, support.href)} label={support.label} className="footer-link" />
      </li>
      <li>
        <Link href={friendsHref} aria-current={here === friendsHref ? "page" : undefined} className="footer-link">
          <HandHeartIcon weight="duotone" aria-hidden="true" />
          {friends.door}
        </Link>
      </li>
      <li>
        <Link href={lostHref} aria-current={here === lostHref ? "page" : undefined} className="footer-link">
          <MapTrifoldIcon weight="duotone" aria-hidden="true" />
          {lost.door}
        </Link>
      </li>
      {earlier && earlierHref ? (
        <li>
          <Link href={earlierHref} aria-current={here === earlierHref ? "page" : undefined} className="footer-link">
            <ClockCounterClockwiseIcon weight="duotone" aria-hidden="true" />
            {earlier.label}
          </Link>
        </li>
      ) : null}
      <li>
        <a href={github.log.href} rel="noopener noreferrer" className="footer-link">
          <PlanetIcon weight="duotone" aria-hidden="true" />
          {github.log.short}
        </a>
      </li>
      <li>
        <a href={github.map.href} rel="noopener noreferrer" className="footer-link">
          <TreeStructureIcon weight="duotone" aria-hidden="true" />
          {github.map.short}
        </a>
      </li>
      <li>
        <a href={github.home.href} rel="noopener noreferrer" className="footer-link">
          <GithubLogoIcon weight="duotone" aria-hidden="true" />
          {github.home.label}
        </a>
      </li>
      <li>
        <a href={github.source.href} rel="noopener noreferrer" className="footer-link">
          <CodeIcon weight="duotone" aria-hidden="true" />
          {github.source.label}
        </a>
      </li>
      <li>
        <button type="button" className="footer-link" onClick={openRisk}>
          <ShieldCheckIcon weight="duotone" aria-hidden="true" />
          {risk}
        </button>
      </li>
      <li>
        <WelcomeAgain label={welcome} className="footer-link footer-welcome" />
      </li>
    </ul>
  );
}
