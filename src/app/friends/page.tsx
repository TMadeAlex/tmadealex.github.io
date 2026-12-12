import type { Metadata } from "next";
import FriendsView from "@/views/FriendsView";
import { content } from "@/data";
import { languageMetadata, shareMetadata } from "@/lib/share";

const { site, friends } = content("en");

export const metadata: Metadata = site.ready
  ? {
      title: friends.title,
      description: friends.description,
      ...shareMetadata("home", `${friends.title} | ${site.name}`, "en", { path: friends.href, description: friends.description }),
      ...languageMetadata("en", "/friends"),
    }
  : {};

/*
 * The friends page in English: a page of thanks to the people he stands beside in public. Its Spanish twin is
 * src/app/es/friends/page.tsx; both draw src/views/FriendsView.tsx. It has no picture of its own to share, so a
 * shared link shows the front page's picture with this page's own sentence.
 */
export default function FriendsPage() {
  return <FriendsView locale="en" />;
}
