import SiteNav from "@/components/chrome/SiteNav";
import type { NavBundle } from "@/components/chrome/SiteNav";
import SupportButton from "@/components/support/SupportButton";
import SupportWindow, { supportTitleId } from "@/components/support/SupportWindow";
import { ByLocale } from "@/i18n/client";
import { content } from "@/data";
import type { Locale } from "@/i18n/config";

/** The menu's words in one language, from site.ts or es/site.ts. */
function bundle(locale: Locale): NavBundle {
  const { site, friends, support, earlier } = content(locale);
  const contact = site.nav.find((link) => link.icon === "contact");
  return {
    name: site.name,
    homeLabel: site.ui.homeWord,
    links: site.nav,
    lost: { href: site.lost.href, door: site.lost.door, label: site.lost.doorLabel },
    friends: { href: friends.href, door: friends.door },
    contact: { href: contact?.href ?? "/contact/", label: contact?.label ?? "Contact" },
    support: { href: support.href, label: support.button },
    explore: site.explore,
    source: site.source,
    /* The earlier versions are always one click away while their list is linked; the preview only while one is published. */
    earlier: earlier.linked ? { href: earlier.href, label: earlier.short } : null,
    preview: earlier.preview.there ? { href: earlier.preview.href, label: earlier.preview.short } : null,
    look: site.look,
    party: site.party,
    graphics: site.graphics,
    languages: site.languages,
    welcomeAgain: site.arrival.again,
    thisPage: { heading: site.ui.thisPage, top: site.ui.jumpTop, bottom: site.ui.jumpBottom, risk: site.status.risk },
    words: { menu: site.ui.menu, openMenu: site.ui.openMenu, closeMenu: site.ui.closeMenu, home: site.ui.home },
  };
}

/**
 * The top of every page: the fixed menu on glass (SiteNav), with the Support
 * button and its window drawn here on the server and handed in, in both
 * languages; the page's address picks one. While the site is not ready it
 * carries only the name of the organisation.
 */
export default function SiteHeader() {
  const en = content("en");
  const es = content("es");
  if (!en.site.ready) {
    return (
      <header className="frame site-header-quiet">
        <p className="brand-quiet">{en.site.organisation}</p>
      </header>
    );
  }

  return (
    <SiteNav
      bundles={{ en: bundle("en"), es: bundle("es") }}
      support={
        <SupportButton
          labels={{
            en: { label: en.support.button, close: en.support.ui.close, jump: { bottom: en.site.ui.jumpBottom, top: en.site.ui.jumpTop } },
            es: { label: es.support.button, close: es.support.ui.close, jump: { bottom: es.site.ui.jumpBottom, top: es.site.ui.jumpTop } },
          }}
          titleId={supportTitleId}
        >
          <ByLocale en={<SupportWindow locale="en" />} es={<SupportWindow locale="es" />} />
        </SupportButton>
      }
    />
  );
}
