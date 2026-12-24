import Link from "next/link";
import {
  ApertureIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  CameraIcon,
  ChartLineUpIcon,
  ChatsCircleIcon,
  CodeIcon,
  GithubLogoIcon,
  HandHeartIcon,
  HouseIcon,
  InstagramLogoIcon,
  LinkedinLogoIcon,
  PlanetIcon,
  StorefrontIcon,
  TreeStructureIcon,
  XLogoIcon,
  YoutubeLogoIcon,
} from "@phosphor-icons/react/ssr";
import Holding from "@/components/Holding";
import PageTitle from "@/components/PageTitle";
import Section from "@/components/Section";
import LostWindows from "@/components/lost/LostWindows";
import { content } from "@/data";
import type { ExternalLink } from "@/data/site";
import { localizeHref } from "@/i18n/config";
import type { Locale } from "@/i18n/config";

const pageIcons = { home: HouseIcon, trading: ChartLineUpIcon, photography: ApertureIcon, contact: ChatsCircleIcon, friends: HandHeartIcon };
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

/** A short list of links that leave this site, each with its picture. */
function Places({ links }: { links: ExternalLink[] }) {
  return (
    <ul className="lost-places">
      {links.map((link) => {
        const Icon = link.icon ? placeIcons[link.icon] : ArrowUpRightIcon;
        return (
          <li key={link.href}>
            <a href={link.href} rel="noopener noreferrer" className="lost-place glass">
              <Icon weight="duotone" aria-hidden="true" className="lost-place-icon" />
              <span>{link.label}</span>
              <ArrowUpRightIcon aria-hidden="true" className="lost-place-out" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}

interface LostViewProps {
  locale: Locale;
  /** True for an address that does not exist: the words on top are notFound's, and the empty box is drawn. */
  wrongAddress?: boolean;
}

/**
 * The never-lost page: every door of this site on one page. The four pages and
 * the friends page are drawn the way his schedule draws a session, as a lit box with its name over
 * it; here the name is the page's own address. Under them, his own pages
 * elsewhere, his home on GitHub, and the three windows that open from any page.
 *
 * It lives at /lost/ (and /es/lost/), with a door in the menu. A wrong address
 * shows the same page: "No session at this address", the empty dashed box, and
 * then every address that does have one.
 */
export default function LostView({ locale, wrongAddress = false }: LostViewProps) {
  const { site, support, earlier, friends } = content(locale);
  if (!site.ready) return <Holding />;

  const t = site.lost;
  const pages = [
    { id: "home" as const, href: "/", name: site.ui.homeWord, line: t.pages.home },
    ...site.nav.map((link) => ({ id: link.icon, href: link.href, name: link.label, line: t.pages[link.icon] })),
    { id: "friends" as const, href: friends.href, name: friends.door, line: friends.doorLine },
  ].map((page) => ({ ...page, href: localizeHref(locale, page.href) }));

  return (
    <div lang={locale === "es" ? "es" : undefined} className="page-lang lost">
      <PageTitle
        kicker={wrongAddress ? site.notFound.kicker : t.kicker}
        title={wrongAddress ? site.notFound.title : t.title}
        lead={
          wrongAddress ? (
            <>
              <p className="page-lead-big">{site.notFound.line}</p>
              <p className="lost-wrong">{t.wrong}</p>
              <p className="mt-8">
                <Link href={localizeHref(locale, "/")} className="button button-solid">
                  {site.notFound.back}
                </Link>
              </p>
            </>
          ) : (
            <p className="page-lead-big">{t.line}</p>
          )
        }
      />

      <nav aria-label={t.pages.title} className="frame lost-doors">
        <ul>
          {wrongAddress ? (
            <li className="lost-door lost-door-empty" aria-hidden="true">
              <span className="lost-door-address">{site.notFound.box}</span>
            </li>
          ) : null}
          {pages.map((page) => {
            const Icon = pageIcons[page.id];
            return (
              <li key={page.href} className="lost-door">
                <Link href={page.href} className="lost-door-link">
                  <span className="lost-door-address">{page.href}</span>
                  <Icon weight="duotone" aria-hidden="true" className="lost-door-icon" />
                  <span className="lost-door-name">{page.name}</span>
                  <span className="lost-door-line">{page.line}</span>
                  <ArrowRightIcon aria-hidden="true" className="lost-door-go" />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <Section id="his-pages" title={t.his.title} intro={<p>{t.his.intro}</p>}>
        <Places links={site.explore.links} />
      </Section>

      <Section id="behind" title={t.behind.title} intro={<p>{t.behind.intro}</p>}>
        <Places links={[site.source.home, { label: site.source.label, href: site.source.href, icon: "code" }, site.source.log, site.source.map]} />
        {/* The door to the earlier versions of this site. Shown only when `linked` in src/data/earlier.ts is true. */}
        {earlier.linked ? (
          <p className="lost-earlier">
            <Link href={localizeHref(locale, earlier.href)}>{earlier.door}</Link>
          </p>
        ) : null}
      </Section>

      <Section id="every-page" title={t.always.title} intro={<p>{t.always.intro}</p>}>
        <LostWindows supportHref={localizeHref(locale, support.href)} words={{ support: support.button, welcome: site.arrival.again, risk: site.status.risk }} />
      </Section>
    </div>
  );
}
