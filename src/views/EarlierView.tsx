import { ArrowRightIcon, PlanetIcon } from "@phosphor-icons/react/ssr";
import Holding from "@/components/Holding";
import PageTitle from "@/components/PageTitle";
import { content } from "@/data";
import type { Locale } from "@/i18n/config";
import { base } from "@/lib/base";

/**
 * Earlier versions of this site, oldest first, at /earlier/ (and /es/earlier/). Each version is drawn the way
 * his schedule draws a session: a box standing on a line, with a small monospace name over it. Here the name
 * over each box is the day it went live. A version that is kept is a lit box and opens as it was; one that is
 * not shown is the dashed, unlit box; "You are here" is the site as it stands today; the preview, when there
 * is one, stands last.
 *
 * The page is quiet: no other page links to it until `linked` in src/data/earlier.ts says so.
 *
 * The links to a version are plain addresses on purpose. A version lives in a folder at the site's own
 * address, so the same link is right from the site, from the preview and from any earlier version.
 */
export default function EarlierView({ locale }: { locale: Locale }) {
  const { site, earlier: t } = content(locale);
  if (!site.ready) return <Holding />;

  const es = locale === "es" ? "es/" : "";
  const inPreview = base === "/preview";
  const here = <span className="earlier-here">{t.here}</span>;

  return (
    <div lang={locale === "es" ? "es" : undefined} className="page-lang lost earlier">
      <PageTitle kicker={t.kicker} title={t.title} lead={<p className="page-lead-big">{t.line}</p>} />

      <nav aria-label={t.listLabel} className="frame earlier-list">
        <ol>
          {t.versions.map((v) => {
            const now = Boolean(v.now) && !inPreview;
            const link = v.open && !now;
            return (
              <li key={v.id} className="earlier-version" data-now={now ? "" : undefined} data-away={v.open ? undefined : ""}>
                <span className="lost-door-address">{v.day}</span>
                {now ? here : null}
                <span className="lost-door-name">{v.name}</span>
                <span className="lost-door-line">{v.line}</span>
                {v.open ? null : <span className="earlier-note">{v.note ?? t.away}</span>}
                <span className="earlier-links">
                  {link ? (
                    <a href={v.now ? `/${es}` : `/earlier/${v.id}/${es}`} className="earlier-open" aria-label={`${t.openLabel} ${v.name}, ${v.day}`}>
                      {t.open}
                      <ArrowRightIcon aria-hidden="true" />
                    </a>
                  ) : null}
                  {v.entry ? (
                    <a href={v.entry} rel="noopener noreferrer" className="earlier-story" aria-label={`${t.changedLabel} ${v.name}`}>
                      <PlanetIcon weight="duotone" aria-hidden="true" />
                      {t.changed}
                    </a>
                  ) : null}
                </span>
              </li>
            );
          })}
          {t.preview.there || inPreview ? (
            <li className="earlier-version" data-coming="">
              <span className="lost-door-address">{t.preview.label}</span>
              {inPreview ? here : null}
              <span className="lost-door-name">{t.preview.name}</span>
              <span className="lost-door-line">{t.preview.line}</span>
              {inPreview ? null : (
                <span className="earlier-links">
                  <a href={`${t.preview.href}${es}`} className="earlier-open">
                    {t.preview.open}
                    <ArrowRightIcon aria-hidden="true" />
                  </a>
                </span>
              )}
            </li>
          ) : null}
        </ol>
        {t.linked ? null : <p className="earlier-quiet">{t.quiet}</p>}
      </nav>
    </div>
  );
}
