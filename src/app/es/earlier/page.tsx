import type { Metadata } from "next";
import EarlierView from "@/views/EarlierView";
import { content } from "@/data";
import { languageMetadata } from "@/lib/share";

const { earlier } = content("es");

export const metadata: Metadata = {
  title: earlier.title,
  description: earlier.line,
  robots: { index: false, follow: false },
  ...languageMetadata("es", "/earlier"),
};

/* Las versiones anteriores de este sitio, en español. */
export default function EarlierPageEs() {
  return <EarlierView locale="es" />;
}
