import type { Metadata } from "next";
import LostView from "@/views/LostView";
import { ByLocale } from "@/i18n/client";
import { site } from "@/data/site";

export const metadata: Metadata = site.ready ? { title: site.notFound.title } : {};

/*
 * A wrong address. Nobody is lost here: it opens onto the never-lost page (src/views/LostView.tsx),
 * with "No session at this address" on top and every door of the site under it. The same page has
 * an address of its own, /lost/. A wrong address under /es/ shows it in Spanish, as the menu
 * already does there. While the site is not ready the view shows the holding page, like every
 * other address.
 */
export default function NotFound() {
  return <ByLocale en={<LostView locale="en" wrongAddress />} es={<LostView locale="es" wrongAddress />} />;
}
