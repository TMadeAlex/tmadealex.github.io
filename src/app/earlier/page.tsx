import type { Metadata } from "next";
import EarlierView from "@/views/EarlierView";
import { content } from "@/data";
import { languageMetadata } from "@/lib/share";

const { site, earlier } = content("en");

/* Never for search engines, whatever `indexable` says: it is a quiet page. */
export const metadata: Metadata = site.ready
  ? { title: earlier.title, description: earlier.line, robots: { index: false, follow: false }, ...languageMetadata("en", "/earlier") }
  : {};

/*
 * Earlier versions of this site, in English: every version, oldest first. Its Spanish twin is
 * src/app/es/earlier/page.tsx. The words and the switches are in src/data/earlier.ts.
 */
export default function EarlierPage() {
  return <EarlierView locale="en" />;
}
