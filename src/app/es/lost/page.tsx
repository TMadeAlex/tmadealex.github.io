import type { Metadata } from "next";
import LostView from "@/views/LostView";
import { content } from "@/data";
import { localizeHref } from "@/i18n/config";
import { languageMetadata, shareMetadata } from "@/lib/share";

const { site } = content("es");

export const metadata: Metadata = {
  title: site.lost.title,
  description: site.lost.line,
  ...shareMetadata("home", `${site.lost.title} | ${site.name}`, "es", {
    path: localizeHref("es", site.lost.href),
    description: site.lost.line,
  }),
  ...languageMetadata("es", "/lost"),
};

/* La página para no perderse, en español: todas las puertas del sitio. */
export default function LostPageEs() {
  return <LostView locale="es" />;
}
