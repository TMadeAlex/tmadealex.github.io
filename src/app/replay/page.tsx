/* The replay page: every picture on this home's GitHub page, each with a button that plays it again. A
   README allows no button, so the profile links here. Written by my-template's scripts/make-replay.py; run it again
   rather than editing. The title is written whole, so it names the page on any site, with or without a title template. */
import type { Metadata } from "next";
import Replay from "./Replay";
import { replay } from "./scenes";
import "./replay.css";

const w = replay.langs.en;

export const metadata: Metadata = {
  title: { absolute: `${w.title} | ${replay.home}` },
  description: w.description,
  alternates: { canonical: "/replay/", languages: { en: "/replay/", es: "/es/replay/", "x-default": "/replay/" } },
};

export default function ReplayPage() {
  return <Replay lang="en" />;
}
