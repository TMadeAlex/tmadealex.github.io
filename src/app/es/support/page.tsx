import type { Metadata } from "next";
import SupportView from "@/views/SupportView";
import { content } from "@/data";
import { languageMetadata, shareMetadata } from "@/lib/share";

const { site, support } = content("es");

/* No share picture of its own: it borrows the front page's, with its own address and sentence. */
export const metadata: Metadata = site.ready
  ? {
      title: support.title,
      description: support.lead,
      ...shareMetadata("home", `${support.title} | ${site.name}`, "es", { path: "/es/support/", description: support.lead }),
      ...languageMetadata("es", "/support"),
    }
  : {};

/* Apoyo en español. */
export default function SupportPageEs() {
  return <SupportView locale="es" />;
}
