/*
 * His name, three ways: the three small drawings of "TMade Alex" made for this home, and where each one sits.
 *
 * A helper drew all three on 3 December 2026, as candidates for his own mark, so that his home can carry his
 * own name and leave the TRADERMADE badge to his community. None was ever chosen between: each has a place of
 * its own (11 December 2026), and all three are shown together on the contact page. The drawings are the
 * files in public/marks/ (PROVENANCE.md says where they came from). They are never stretched, recoloured or
 * re-lettered: each is shown as it was drawn, white for the night look and deep teal for the morning look.
 *
 * To take one off the site, take its entry out of `list`; the places that show it are named in `where`.
 */

export interface MarkEntry {
  /** Which drawing: the file is public/marks/tmade-alex-<id>-clear-on-dark.svg (and -on-light.svg). */
  id: "one-line" | "two-lines" | "ta";
  /** What it is called here. */
  name: string;
  /** What it spells, for a screen reader. */
  spells: string;
  /** One plain line: where it sits. */
  where: string;
}

export const marks = {
  title: "His name, three ways",
  intro: "Three small drawings of his name, made for this home. Each has a place of its own.",
  list: [
    {
      id: "one-line",
      name: "One line",
      spells: "TMade Alex, on one line, ending in a dot",
      where: "His name in full. It sits at the top of every page of this site, and leads to the front page.",
    },
    {
      id: "two-lines",
      name: "Two lines",
      spells: "TMade over Alex, ending in a dot",
      where: "“TMade” over “Alex.”. It sits at the top of his AstroLog, the record of every change, and on a phone's home screen.",
    },
    {
      id: "ta",
      name: "TA",
      spells: "T A, ending in a dot",
      where: "His initials, for small places: the browser tab, the foot of every page, and the corner of the picture a shared link shows.",
    },
  ] as MarkEntry[],
  note: "A helper drew them in this site's own lettering. They are not TMade Alex's choice yet: each comes down on his word. The TRADERMADE badge stays his community's.",
};

export type Marks = typeof marks;
