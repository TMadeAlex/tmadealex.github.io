import type { Metadata } from "next";
import LostView from "@/views/LostView";
import { content } from "@/data";
import { languageMetadata, shareMetadata } from "@/lib/share";

const { site } = content("en");

export const metadata: Metadata = site.ready
  ? {
      title: site.lost.title,
      description: site.lost.line,
      ...shareMetadata("home", `${site.lost.title} | ${site.name}`, "en", { path: site.lost.href, description: site.lost.line }),
      ...languageMetadata("en", "/lost"),
    }
  : {};

/*
 * The never-lost page in English: every door of the site, at an address of its own. A wrong
 * address shows the same view (src/app/not-found.tsx). Its Spanish twin is src/app/es/lost/page.tsx.
 */
export default function LostPage() {
  return <LostView locale="en" />;
}
