import { at } from "@/lib/base";

export type MarkName = "one-line" | "two-lines" | "ta";

interface MarkProps {
  /** Which of the three drawings of his name (src/data/marks.ts). */
  which: MarkName;
  /** True where the mark is in sight as a page opens (the menu): both drawings are fetched at once. */
  eager?: boolean;
  className?: string;
}

/**
 * One of the three drawings of his name, as it was drawn: the file in public/marks/ with white letters for the
 * night look, and the one with deep teal letters for the morning look. Only the one that matches the look is
 * shown (src/styles/friends.css, "the marks").
 *
 * Each file is a square with the letters in the middle, so the square is shown through a window the size of
 * the letters. Nothing is stretched or recoloured. Set its height where it is used, with --mark-h.
 *
 * It is a picture with no words of its own: whatever holds it says what it is (a link's label, a caption).
 */
export default function Mark({ which, eager = false, className = "" }: MarkProps) {
  const file = (ground: "dark" | "light") => at(`/marks/tmade-alex-${which}-clear-on-${ground}.svg`);
  const loading = eager ? "eager" : "lazy";
  return (
    <span className={`mark mark-${which} ${className}`} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="mark-on-dark" src={file("dark")} alt="" width={1024} height={1024} decoding="async" loading={loading} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="mark-on-light" src={file("light")} alt="" width={1024} height={1024} decoding="async" loading={loading} />
    </span>
  );
}
