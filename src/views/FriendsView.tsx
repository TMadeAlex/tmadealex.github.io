import Holding from "@/components/Holding";
import PageTitle from "@/components/PageTitle";
import Section from "@/components/Section";
import FriendsRow from "@/components/friends/FriendsRow";
import { content } from "@/data";
import type { Locale } from "@/i18n/config";

/**
 * The friends page: a page of thanks to the people TMade Alex stands beside in public. Each is a tile: a name
 * set in type, one line from that person's own page, the public page that shows the two side by side, and a
 * link to the page that person publishes. No picture, no logo, no code, and nothing said in his name.
 *
 * The tiles drift in a row (src/components/friends/FriendsRow.tsx), and stand as a plain list when nothing
 * moves. Every word, and the list itself, is in src/data/friends.ts: one more friend is one more entry there.
 */
export default function FriendsView({ locale }: { locale: Locale }) {
  const { site, friends } = content(locale);
  if (!site.ready) return <Holding />;

  return (
    <div lang={locale === "es" ? "es" : undefined} className="page-lang friends">
      <PageTitle
        kicker={friends.kicker}
        title={friends.title}
        lead={
          <>
            <p className="page-lead-big">{friends.lead}</p>
            <p className="friends-thanks">{friends.thanks}</p>
          </>
        }
      />

      <FriendsRow people={friends.people} words={friends.row} leave={friends.leave} />

      <Section id="kept" title={friends.note.title}>
        <div className="prose prose-small">
          {friends.note.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </Section>
    </div>
  );
}
