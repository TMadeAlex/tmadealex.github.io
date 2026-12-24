import Link from "next/link";
import StatusBar from "@/components/chrome/StatusBar";
import FooterNav from "@/components/chrome/FooterNav";
import Mark from "@/components/Mark";
import { ByLocale } from "@/i18n/client";
import { localizeHref } from "@/i18n/config";
import type { Locale } from "@/i18n/config";
import { content } from "@/data";

/** The quiet note at the very end of a page, in one language. */
function EndNote({ locale }: { locale: Locale }) {
  const { site, friends, support, earlier } = content(locale);
  return (
    <footer className="frame site-footer">
      <div className="site-footer-grid">
        <div>
          {/* His initials, "TA.": the smallest of the three drawings of his name (src/data/marks.ts). */}
          <Link href={localizeHref(locale, "/")} className="footer-mark" aria-label={site.ui.home}>
            <Mark which="ta" />
          </Link>
          <FooterNav
            locale={locale}
            homeLabel={site.ui.homeWord}
            links={site.nav}
            github={{
              home: site.source.home,
              source: { label: site.source.label, href: site.source.href },
              log: { short: site.source.log.short, href: site.source.log.href },
              map: { short: site.source.map.short, href: site.source.map.href },
            }}
            earlier={earlier.linked ? { href: earlier.href, label: earlier.short } : null}
            risk={site.status.risk}
            welcome={site.arrival.again}
            lost={{ href: site.lost.href, door: site.lost.door }}
            friends={{ href: friends.href, door: friends.door }}
            support={{ href: support.href, label: support.button }}
          />
        </div>
        <div className="footer-lines">
          {site.footer.lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </div>
    </footer>
  );
}

/** The status bar fixed at the foot of the screen, in one language. */
function Bar({ locale }: { locale: Locale }) {
  const { site, schedule, remembers } = content(locale);
  return (
    <StatusBar
      sessions={schedule.sessions}
      days={schedule.days}
      zone={schedule.zone}
      posted={schedule.sessions.map((s) => `${s.short} ${s.posted}`).join("  ·  ")}
      words={{ ...site.status, in: schedule.words.in, h: schedule.words.hours, min: schedule.words.minutes }}
      source={site.source}
      welcome={{ label: site.arrival.again, short: site.arrival.againShort }}
      lost={{ href: localizeHref(locale, site.lost.href), door: site.lost.door, label: site.lost.doorLabel }}
      cookie={remembers.label}
    />
  );
}

/**
 * The foot of every page once the site is ready: a quiet note at the very end
 * of the page (where the words come from, the risk line, the pages), and the
 * thin status bar fixed at the bottom of the screen, each in the page's language.
 */
export default function SiteFooter() {
  if (!content("en").site.ready) return null;
  return (
    <>
      <ByLocale en={<EndNote locale="en" />} es={<EndNote locale="es" />} />
      <ByLocale en={<Bar locale="en" />} es={<Bar locale="es" />} />
    </>
  );
}
