import type { Metadata } from "next";
import SupportView from "@/views/SupportView";
import { content } from "@/data";
import { languageMetadata, shareMetadata } from "@/lib/share";

const { site, support } = content("en");

/* No share picture of its own: it borrows the front page's, with its own address and sentence. */
export const metadata: Metadata = site.ready
  ? {
      title: support.title,
      description: support.lead,
      ...shareMetadata("home", `${support.title} | ${site.name}`, "en", { path: "/support/", description: support.lead }),
      ...languageMetadata("en", "/support"),
    }
  : {};

/* Support in English. Its Spanish twin is src/app/es/support/page.tsx; both draw src/views/SupportView.tsx. */
export default function SupportPage() {
  return <SupportView locale="en" />;
}
