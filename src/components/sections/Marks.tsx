import Mark from "@/components/Mark";
import Section from "@/components/Section";
import { content } from "@/data";
import type { Locale } from "@/i18n/config";

/**
 * His name, three ways: the three drawings of "TMade Alex" shown together, each with one plain line saying
 * where it sits. It is on the contact page, where a visitor looks for his name and where to find him. The
 * words are in src/data/marks.ts, and the drawings are the files in public/marks/ (PROVENANCE.md).
 */
export default function Marks({ locale = "en" }: { locale?: Locale }) {
  const { marks } = content(locale);
  if (marks.list.length === 0) return null;
  return (
    <Section id="his-name" title={marks.title} intro={<p>{marks.intro}</p>}>
      <ul className="marks-list">
        {marks.list.map((mark) => (
          <li key={mark.id} className="marks-item glass">
            <div className="marks-stage" role="img" aria-label={mark.spells}>
              <Mark which={mark.id} />
            </div>
            <div className="marks-words">
              <p className="marks-name">{mark.name}</p>
              <p className="marks-where">{mark.where}</p>
            </div>
          </li>
        ))}
      </ul>
      <p className="marks-note">{marks.note}</p>
    </Section>
  );
}
