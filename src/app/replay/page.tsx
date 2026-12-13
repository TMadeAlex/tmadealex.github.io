/* The replay page: every picture on this home's GitHub page, each with a "Play it again" button. A README allows no
   button, so the profile links here. Written by my-template's scripts/make-replay.py; run it again rather than editing. */
import type { Metadata } from "next";
import Replay from "./Replay";
import { replay } from "./scenes";
import "./replay.css";

export const metadata: Metadata = { title: "Play it again", description: replay.description };

export default function ReplayPage() {
  return (
    <section className="replay" aria-labelledby="replay-h">
      <p className="replay-kicker">{replay.kicker}</p>
      <h1 id="replay-h">Play it again</h1>
      <p className="replay-lede">{replay.lede}</p>
      <Replay />
      <noscript>
        <p className="replay-note">The buttons need the page&apos;s small script. Without it, reloading the page plays every picture again.</p>
      </noscript>
      <p className="replay-note">{replay.note}</p>
    </section>
  );
}
