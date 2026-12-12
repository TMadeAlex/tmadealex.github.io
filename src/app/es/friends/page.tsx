import type { Metadata } from "next";
import FriendsView from "@/views/FriendsView";
import { content } from "@/data";
import { localizeHref } from "@/i18n/config";
import { languageMetadata, shareMetadata } from "@/lib/share";

const { site, friends } = content("es");

export const metadata: Metadata = {
  title: friends.title,
  description: friends.description,
  ...shareMetadata("home", `${friends.title} | ${site.name}`, "es", {
    path: localizeHref("es", friends.href),
    description: friends.description,
  }),
  ...languageMetadata("es", "/friends"),
};

/* Amigos, en español: una página de agradecimiento. */
export default function FriendsPageEs() {
  return <FriendsView locale="es" />;
}
