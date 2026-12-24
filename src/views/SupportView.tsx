import Holding from "@/components/Holding";
import PageTitle from "@/components/PageTitle";
import { SupportList } from "@/components/support/SupportWindow";
import { content } from "@/data";
import type { Locale } from "@/i18n/config";

/* The Support window's own words, as a page: the same list, drawn by the same component from src/data/support.ts. */
export default function SupportView({ locale }: { locale: Locale }) {
  const { site, support } = content(locale);
  if (!site.ready) return <Holding />;

  return (
    <div lang={locale === "es" ? "es" : undefined} className="page-lang">
      <PageTitle kicker={support.kicker} title={support.title} lead={<p className="page-lead-big">{support.lead}</p>} />
      <div className="frame">
        <div className="support-page">
          <SupportList locale={locale} heading="h2" />
        </div>
      </div>
    </div>
  );
}
