"use client";

import { useEffect, useRef, useState } from "react";
import type { MouseEvent, ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import {
  ApertureIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  ArrowUpRightIcon,
  CameraIcon,
  CaretDownIcon,
  ChartLineUpIcon,
  ClockCounterClockwiseIcon,
  CodeIcon,
  ChatsCircleIcon,
  CompassIcon,
  EyeIcon,
  GithubLogoIcon,
  HandHeartIcon,
  HandWavingIcon,
  HouseIcon,
  InstagramLogoIcon,
  LinkedinLogoIcon,
  ListIcon,
  MapTrifoldIcon,
  PlanetIcon,
  ShieldCheckIcon,
  StorefrontIcon,
  TranslateIcon,
  TreeStructureIcon,
  XIcon,
  XLogoIcon,
  YoutubeLogoIcon,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import type { ExternalLink, Graphics as GraphicsWords, NavLink } from "@/data/site";
import GraphicsChoice from "@/components/chrome/GraphicsChoice";
import LookToggle from "@/components/chrome/LookToggle";
import Mark from "@/components/Mark";
import ScrollJump from "@/components/chrome/ScrollJump";
import { openRisk } from "@/components/chrome/RiskWindow";
import { useLocale } from "@/i18n/client";
import { localizeHref, twinHref } from "@/i18n/config";
import type { Locale } from "@/i18n/config";
import PartyToggle from "@/components/chrome/PartyToggle";
import { useGraphics } from "@/lib/use-media";
import { wantsStill } from "@/lib/look";

const pageIcons = { trading: ChartLineUpIcon, photography: ApertureIcon, contact: ChatsCircleIcon };
const placeIcons = {
  youtube: YoutubeLogoIcon,
  whop: StorefrontIcon,
  x: XLogoIcon,
  instagram: InstagramLogoIcon,
  camera: CameraIcon,
  linkedin: LinkedinLogoIcon,
  github: GithubLogoIcon,
  code: CodeIcon,
  log: PlanetIcon,
  map: TreeStructureIcon,
};

/** The menu's words in one language. */
export interface NavBundle {
  name: string;
  homeLabel: string;
  links: NavLink[];
  /** The never-lost page: its address, the menu's word, and the fuller words for a screen reader. */
  lost: { href: string; door: string; label: string };
  /** The friends page: its address and the menu's word. It is first in Explore, and in the foot and the never-lost page. */
  friends: { href: string; door: string };
  /** The contact page: in the bar straight after Support. */
  contact: { href: string; label: string };
  explore: { label: string; links: ExternalLink[] };
  source: {
    menu: string;
    label: string;
    short: string;
    href: string;
    home: ExternalLink & { short: string };
    log: ExternalLink & { short: string };
    map: ExternalLink & { short: string };
  };
  /** The earlier versions of this site (null while `linked` in earlier.ts is false), and the preview (null unless one is published). */
  earlier: { href: string; label: string } | null;
  preview: { href: string; label: string } | null;
  look: { heading: string; night: string; morning: string; toNight: string; toMorning: string };
  party: { heading: string; name: string; label: string; hint: string };
  graphics: GraphicsWords;
  languages: { heading: string; other: string; otherShort: string; otherLabel: string; otherLang: string };
  welcomeAgain: string;
  thisPage: { heading: string; top: string; bottom: string; risk: string };
  words: { menu: string; openMenu: string; closeMenu: string; home: string };
}

interface SiteNavProps {
  /** The menu's words in English and in Spanish; the page's address picks one. */
  bundles: Record<Locale, NavBundle>;
  /** The Support button and its window, drawn on the server. */
  support: ReactNode;
}

function PlaceIcon({ icon }: { icon?: ExternalLink["icon"] }) {
  const Icon = icon ? placeIcons[icon] : ArrowUpRightIcon;
  return <Icon weight="duotone" aria-hidden="true" className="nav-icon" />;
}

/** One line in a menu: a page of this site (`inside`), or a page elsewhere, which shows a small arrow. */
interface MenuItem {
  href: string;
  label: string;
  icon: Icon;
  inside?: boolean;
  /** A page served beside this site but not built with it (the preview): a plain link, so the browser loads it whole. */
  plain?: boolean;
  current?: boolean;
}

interface NavDropdownProps {
  id: string;
  label: string;
  icon: Icon;
  /** The menu's lines, in groups with a thin rule between them. */
  groups: MenuItem[][];
  /** Hide the word when the bar is tight, keeping the picture; the name stays for a screen reader and as a tooltip. */
  labelClass?: string;
}

/** His pages elsewhere and this site's own source, as lines of a menu. */
const outward = (links: ExternalLink[]): MenuItem[] => links.map((link) => ({ href: link.href, label: link.label, icon: link.icon ? placeIcons[link.icon] : ArrowUpRightIcon }));

/**
 * A pill that opens a small menu (Explore, GitHub): pages of this site first where there are any, then his
 * pages elsewhere. It closes on a click elsewhere, on Escape (the keyboard goes back to the pill), and when the
 * keyboard leaves it.
 */
function NavDropdown({ id, label, icon: PillIcon, groups, labelClass }: NavDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        ref.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="nav-explore">
      <button
        type="button"
        className="nav-pill"
        aria-expanded={open}
        aria-controls={id}
        aria-label={labelClass ? label : undefined}
        title={label}
        onClick={() => setOpen((was) => !was)}
      >
        <PillIcon weight="duotone" aria-hidden="true" className="nav-icon" />
        <span className={labelClass}>{label}</span>
        <CaretDownIcon weight="bold" aria-hidden="true" className={open ? "nav-caret nav-caret-open" : "nav-caret"} />
      </button>
      <AnimatePresence>
        {open ? (
          <motion.ul
            id={id}
            className="nav-menu glass"
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
            onBlur={(event) => {
              if (!ref.current?.contains(event.relatedTarget as Node)) setOpen(false);
            }}
          >
            {groups.map((group, g) =>
              group.map((item, i) => (
                <li key={item.href} className={g > 0 && i === 0 ? "nav-menu-group" : undefined}>
                  {item.plain ? (
                    <a href={item.href} className="nav-menu-link" onClick={() => setOpen(false)}>
                      <item.icon weight="duotone" aria-hidden="true" className="nav-icon" />
                      <span>{item.label}</span>
                    </a>
                  ) : item.inside ? (
                    <Link href={item.href} className="nav-menu-link" aria-current={item.current ? "page" : undefined} onClick={() => setOpen(false)}>
                      <item.icon weight="duotone" aria-hidden="true" className="nav-icon" />
                      <span>{item.label}</span>
                    </Link>
                  ) : (
                    <a href={item.href} rel="noopener noreferrer" className="nav-menu-link" onClick={() => setOpen(false)}>
                      <item.icon weight="duotone" aria-hidden="true" className="nav-icon" />
                      <span>{item.label}</span>
                      <ArrowUpRightIcon aria-hidden="true" className="nav-menu-out" />
                    </a>
                  )}
                </li>
              )),
            )}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/**
 * The menu, fixed at the top of the screen on frosted glass, laid out as the three sister sites lay theirs
 * (Erkan's house, Rhebe's ride and this one share where things are): his name (the one-line drawing of it,
 * src/components/Mark.tsx), the home mark, and after a pipe the page you are on; the pages as pills with their
 * pictures (a glowing pill slides to the page you are on); "Lost?" (the never-lost page: every door on one
 * page); Explore (the friends page and the never-lost page, then his own pages elsewhere); GitHub (his home
 * there, this site's source, what changed, the map of his home, the earlier versions of this site, and the
 * preview when one is published); the language, the night and morning looks, PARTY_MODE, Support, and Contact
 * straight after it. When the bar is tight, Explore and GitHub show their pictures alone.
 *
 * On a narrow screen the pages fold into a menu button that opens a panel from
 * the right. That panel is the browser's own modal dialog, so Tab stays inside
 * it and Escape closes it.
 */
export default function SiteNav({ bundles, support }: SiteNavProps) {
  const pathname = usePathname();
  const here = pathname.endsWith("/") ? pathname : `${pathname}/`;
  const locale = useLocale();
  const { homeLabel, explore, source, look, party, graphics, languages, welcomeAgain, thisPage, words, earlier, preview } = bundles[locale];
  const drawn = useGraphics();
  const links = bundles[locale].links.map((link) => ({ ...link, href: localizeHref(locale, link.href) }));
  const homeHref = localizeHref(locale, "/");
  const lost = { ...bundles[locale].lost, href: localizeHref(locale, bundles[locale].lost.href) };
  const friends = { ...bundles[locale].friends, href: localizeHref(locale, bundles[locale].friends.href) };
  const contact = { ...bundles[locale].contact, href: localizeHref(locale, bundles[locale].contact.href) };
  const earlierHref = earlier ? localizeHref(locale, earlier.href) : null;
  /* Explore: the two pages of this site that are easy to miss, then his own pages elsewhere. */
  const exploreGroups: MenuItem[][] = [
    [
      { href: friends.href, label: friends.door, icon: HandHeartIcon, inside: true, current: here === friends.href },
      { href: lost.href, label: lost.door, icon: MapTrifoldIcon, inside: true, current: here === lost.href },
    ],
    outward(explore.links),
  ];
  /* GitHub: where his home is kept and what was done to it; then this site as it was, and as it will be. */
  const githubGroups: MenuItem[][] = [
    outward([source.home, { label: source.label, href: source.href, icon: "code" }, source.log, source.map]),
    [
      ...(earlier && earlierHref ? [{ href: earlierHref, label: earlier.label, icon: ClockCounterClockwiseIcon, inside: true, current: here === earlierHref }] : []),
      ...(preview ? [{ href: preview.href, label: preview.label, icon: EyeIcon, inside: true, plain: true }] : []),
    ],
  ].filter((group) => group.length > 0);
  const twin = twinHref(here);
  const [scrolled, setScrolled] = useState(false);
  /* The panel is open on the page it was opened on; moving to another page closes it by itself. */
  const [openOn, setOpenOn] = useState<string | null>(null);
  const drawerOpen = openOn === pathname;
  const panelRef = useRef<HTMLDivElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  /*
   * While the panel is open: the page behind holds still, the keyboard starts on its first link,
   * Escape closes it, and Tab goes round inside it. On closing, the keyboard returns to the menu button.
   */
  useEffect(() => {
    if (!drawerOpen) return;
    const panel = panelRef.current;
    document.documentElement.classList.add("drawer-open");
    const focusables = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []).filter((el) => el.offsetParent !== null);
    const first = window.setTimeout(() => focusables()[1]?.focus({ preventScroll: true }), 60);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpenOn(null);
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      if (event.shiftKey && document.activeElement === firstItem) {
        event.preventDefault();
        lastItem.focus();
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault();
        firstItem.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const burger = burgerRef.current;
    return () => {
      window.clearTimeout(first);
      document.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("drawer-open");
      burger?.focus({ preventScroll: true });
    };
  }, [drawerOpen]);

  const onHome = (event: MouseEvent) => {
    if (here === homeHref) {
      event.preventDefault();
      const still = wantsStill();
      window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
    }
  };

  const openDrawer = () => setOpenOn(pathname);
  const closeDrawer = () => setOpenOn(null);

  /* From the phone menu: close it, then go to the top or the end of the page. */
  const jumpPage = (where: "top" | "bottom") => {
    closeDrawer();
    const still = wantsStill();
    window.scrollTo({ top: where === "top" ? 0 : document.documentElement.scrollHeight, behavior: still ? "auto" : "smooth" });
  };

  return (
    <header className={scrolled ? "nav-bar nav-bar-scrolled" : "nav-bar"}>
      <div className="frame nav-inner">
        <Link href={homeHref} className="brand nav-brand" aria-label={words.home} onClick={onHome}>
          {/* His name as the one-line mark: "TMade Alex." in this site's own lettering, drawn once (src/data/marks.ts). */}
          <span className="nav-brand-word">
            <Mark which="one-line" eager />
          </span>
          <HouseIcon weight="duotone" aria-hidden="true" className="nav-brand-home" />
          <span className="nav-brand-here" aria-hidden="true">
            {here === homeHref
              ? homeLabel
              : here === lost.href
                ? lost.door
                : here === friends.href
                  ? friends.door
                  : links.find((l) => l.href === here)?.label ?? ""}
          </span>
        </Link>

        <nav aria-label={words.menu} className="nav-pages">
          <ul>
            {links
              .filter((link) => link.icon !== "contact")
              .map((link) => {
              const Icon = pageIcons[link.icon];
              const current = here === link.href;
              return (
                <li key={link.href}>
                  <Link href={link.href} aria-current={current ? "page" : undefined} className="nav-pill">
                    {current ? (
                      <motion.span layoutId="nav-here" className="nav-pill-here" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                    ) : null}
                    <Icon weight="duotone" aria-hidden="true" className="nav-icon" />
                    <span>{link.label}</span>
                  </Link>
                </li>
              );
              })}
            <li>
              <Link
                href={lost.href}
                aria-current={here === lost.href ? "page" : undefined}
                aria-label={lost.label}
                title={lost.label}
                className="nav-pill nav-pill-lost"
              >
                {here === lost.href ? (
                  <motion.span layoutId="nav-here" className="nav-pill-here" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                ) : null}
                <MapTrifoldIcon weight="duotone" aria-hidden="true" className="nav-icon" />
                <span className="nav-lost-word">{lost.door}</span>
              </Link>
            </li>
          </ul>

          <span className="nav-rule" aria-hidden="true" />

          <NavDropdown id="nav-explore-menu" label={explore.label} icon={CompassIcon} labelClass="nav-menu-word" groups={exploreGroups} />
          <NavDropdown id="nav-github-menu" label={source.menu} icon={GithubLogoIcon} labelClass="nav-menu-word" groups={githubGroups} />
        </nav>

        <div className="nav-tools">
          {twin !== here ? (
            <Link
              href={twin}
              hrefLang={languages.otherLang}
              lang={languages.otherLang}
              className="tool-button lang-toggle"
              aria-label={languages.otherLabel}
              title={languages.otherLabel}
            >
              <TranslateIcon weight="duotone" aria-hidden="true" />
              <span className="lang-word">{languages.otherShort}</span>
            </Link>
          ) : null}
          <LookToggle words={look} />
          <span className="nav-party-wide">
            <PartyToggle name={party.name} label={party.label} hint={party.hint} />
          </span>
          {support}
          {/* Contact, straight after Support, as on the sister sites. */}
          <Link
            href={contact.href}
            className="contact-open"
            aria-current={here === contact.href ? "page" : undefined}
            aria-label={contact.label}
            title={contact.label}
          >
            <ChatsCircleIcon weight="duotone" aria-hidden="true" className="support-open-icon" />
            <span className="contact-open-word">{contact.label}</span>
          </Link>
          <button
            ref={burgerRef}
            type="button"
            className="nav-burger"
            onClick={openDrawer}
            aria-label={words.openMenu}
            aria-haspopup="dialog"
            aria-expanded={drawerOpen}
            aria-controls="nav-drawer"
          >
            <ListIcon weight="duotone" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/*
        * The panel waits just off the right edge of the screen and slides in from there. It is not
        * the browser's dialog: some phones drew that from the left for a moment before moving it.
        */}
      <div id="nav-drawer" className={drawerOpen ? "drawer drawer-open" : "drawer"} inert={!drawerOpen}>
        <div className="drawer-scrim" onClick={closeDrawer} aria-hidden="true" />
        <div ref={panelRef} className="drawer-panel glass" role="dialog" aria-modal="true" aria-label={words.menu}>
          <div className="drawer-head">
            <span className="drawer-heading">{words.menu}</span>
            <button type="button" className="drawer-close" onClick={closeDrawer} aria-label={words.closeMenu}>
              <XIcon weight="bold" aria-hidden="true" />
            </button>
          </div>

          <ul className="drawer-list">
            <li>
              <Link href={homeHref} className="drawer-link" aria-current={here === homeHref ? "page" : undefined} onClick={onHome}>
                <HouseIcon weight="duotone" aria-hidden="true" className="nav-icon" />
                <span>{homeLabel}</span>
              </Link>
            </li>
            {links.map((link) => {
              const Icon = pageIcons[link.icon];
              return (
                <li key={link.href}>
                  <Link href={link.href} className="drawer-link" aria-current={here === link.href ? "page" : undefined}>
                    <Icon weight="duotone" aria-hidden="true" className="nav-icon" />
                    <span>{link.label}</span>
                  </Link>
                </li>
              );
            })}
            <li>
              <Link href={lost.href} className="drawer-link" aria-current={here === lost.href ? "page" : undefined}>
                <MapTrifoldIcon weight="duotone" aria-hidden="true" className="nav-icon" />
                <span>{lost.door}</span>
              </Link>
            </li>
          </ul>

          <p className="drawer-heading drawer-sub">{explore.label}</p>
          <ul className="drawer-list">
            <li>
              <Link href={friends.href} className="drawer-link" aria-current={here === friends.href ? "page" : undefined}>
                <HandHeartIcon weight="duotone" aria-hidden="true" className="nav-icon" />
                <span>{friends.door}</span>
              </Link>
            </li>
            {explore.links.map((link) => (
              <li key={link.href}>
                <a href={link.href} rel="noopener noreferrer" className="drawer-link">
                  <PlaceIcon icon={link.icon} />
                  <span>{link.label}</span>
                  <ArrowUpRightIcon aria-hidden="true" className="nav-menu-out" />
                </a>
              </li>
            ))}
          </ul>

          {twin !== here ? (
            <>
              <p className="drawer-heading drawer-sub">{languages.heading}</p>
              <ul className="drawer-list">
                <li>
                  <Link href={twin} hrefLang={languages.otherLang} lang={languages.otherLang} className="drawer-link">
                    <TranslateIcon weight="duotone" aria-hidden="true" className="nav-icon" />
                    <span>{languages.other}</span>
                  </Link>
                </li>
              </ul>
            </>
          ) : null}

          <p className="drawer-heading drawer-sub">{look.heading}</p>
          <div className="drawer-row">
            <span>
              {look.night} / {look.morning}
            </span>
            <LookToggle words={look} />
          </div>
          <div className="drawer-row">
            <span>{party.heading}</span>
            <PartyToggle name={party.name} label={party.label} hint={party.hint} />
          </div>
          <GraphicsChoice words={graphics} value={drawn} variant="row" />

          <p className="drawer-heading drawer-sub">{thisPage.heading}</p>
          <ul className="drawer-list">
            <li>
              <button type="button" className="drawer-link drawer-button" onClick={() => jumpPage("top")}>
                <ArrowUpIcon weight="duotone" aria-hidden="true" className="nav-icon" />
                <span>{thisPage.top}</span>
              </button>
            </li>
            <li>
              <button type="button" className="drawer-link drawer-button" onClick={() => jumpPage("bottom")}>
                <ArrowDownIcon weight="duotone" aria-hidden="true" className="nav-icon" />
                <span>{thisPage.bottom}</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                className="drawer-link drawer-button"
                onClick={() => {
                  closeDrawer();
                  openRisk();
                }}
              >
                <ShieldCheckIcon weight="duotone" aria-hidden="true" className="nav-icon" />
                <span>{thisPage.risk}</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                className="drawer-link drawer-button"
                onClick={() => {
                  closeDrawer();
                  window.dispatchEvent(new Event("tmade:arrival"));
                }}
              >
                <HandWavingIcon weight="duotone" aria-hidden="true" className="nav-icon" />
                <span>{welcomeAgain}</span>
              </button>
            </li>
          </ul>

          <ul className="drawer-list drawer-foot">
            <li>
              <a href={source.home.href} rel="noopener noreferrer" className="drawer-link">
                <GithubLogoIcon weight="duotone" aria-hidden="true" className="nav-icon" />
                <span>{source.home.label}</span>
              </a>
            </li>
            <li>
              <a href={source.href} rel="noopener noreferrer" className="drawer-link">
                <CodeIcon weight="duotone" aria-hidden="true" className="nav-icon" />
                <span>{source.label}</span>
              </a>
            </li>
            <li>
              <a href={source.log.href} rel="noopener noreferrer" className="drawer-link">
                <PlanetIcon weight="duotone" aria-hidden="true" className="nav-icon" />
                <span>{source.log.label}</span>
              </a>
            </li>
            <li>
              <a href={source.map.href} rel="noopener noreferrer" className="drawer-link">
                <TreeStructureIcon weight="duotone" aria-hidden="true" className="nav-icon" />
                <span>{source.map.label}</span>
              </a>
            </li>
            {earlier && earlierHref ? (
              <li>
                <Link href={earlierHref} className="drawer-link" aria-current={here === earlierHref ? "page" : undefined}>
                  <ClockCounterClockwiseIcon weight="duotone" aria-hidden="true" className="nav-icon" />
                  <span>{earlier.label}</span>
                </Link>
              </li>
            ) : null}
            {preview ? (
              <li>
                <a href={preview.href} className="drawer-link">
                  <EyeIcon weight="duotone" aria-hidden="true" className="nav-icon" />
                  <span>{preview.label}</span>
                </a>
              </li>
            ) : null}
          </ul>
          <ScrollJump labels={{ bottom: thisPage.bottom, top: thisPage.top }} />
        </div>
      </div>
    </header>
  );
}
