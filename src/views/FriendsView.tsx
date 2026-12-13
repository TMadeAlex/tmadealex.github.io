import Holding from "@/components/Holding";
import PageTitle from "@/components/PageTitle";
import Section from "@/components/Section";
import FriendsRow from "@/components/friends/FriendsRow";
import { content } from "@/data";
import type { Locale } from "@/i18n/config";

/**
 * The friends page: a page of thanks to the people TMade Alex stands beside. Each is a tile: a name set in type
 * and "Click to discover more". The tile opens a card: the name, one plain line, that person's own pages
 * (Instagram first, then X, then the rest), a line of their own where there is one, and why they are here.
 * Under the row, two shout-outs side by side. No picture, no logo, and nothing said in his name.
 *
 * The tiles drift in a row that never ends (src/components/friends/FriendsRow.tsx), and stand as a plain list
 * when nothing moves. Every word, and the list itself, is in src/data/friends.ts: one more friend is one more
 * entry there.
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

      <FriendsRow
        people={friends.people}
        words={friends.row}
        leave={friends.leave}
        shouts={friends.shouts}
        jump={{ bottom: site.ui.jumpBottom, top: site.ui.jumpTop }}
      />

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
