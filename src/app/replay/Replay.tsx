"use client";
/* The buttons of the replay page. Written by my-template's scripts/make-replay.py; run it again rather than editing.
   A picture inside an <img> restarts its motion only as a new picture, so a button makes a fresh copy (a blob:
   address) of the picture written into scenes.ts. Nothing is fetched. With reduced motion a button says why it does
   not play. Without script the buttons never appear. */
import { useState, useSyncExternalStore } from "react";
import { replay } from "./scenes";

type Made = { light: string; dark: string | null } | null;
const QUERY = "(prefers-reduced-motion: reduce)";

function watch(changed: () => void) {
  const m = window.matchMedia(QUERY);
  m.addEventListener("change", changed);
  return () => m.removeEventListener("change", changed);
}
const never = () => () => {};

function fresh(uri: string) {
  return URL.createObjectURL(new Blob([decodeURIComponent(uri.slice(uri.indexOf(",") + 1))], { type: "image/svg+xml" }));
}

export default function Replay() {
  // the reader's setting, read from the browser (false while the page is written out, before any browser has it)
  const calm = useSyncExternalStore(watch, () => window.matchMedia(QUERY).matches, () => false);
  // the buttons appear only once the script runs, so a page without script shows none that do nothing
  const ready = useSyncExternalStore(never, () => true, () => false);
  const [made, setMade] = useState<Made[]>(() => replay.scenes.map(() => null));
  const [said, setSaid] = useState<string[]>(() => replay.scenes.map(() => ""));
  function play(i: number) {
    const say = (t: string) => setSaid((all) => all.map((x, k) => (k === i ? t : x)));
    if (calm) return say(replay.saidCalm);
    const sc = replay.scenes[i];
    const old = made[i];
    setMade((all) => all.map((x, k) => (k === i ? { light: fresh(sc.light), dark: sc.dark ? fresh(sc.dark) : null } : x)));
    say(replay.saidPlay);
    if (old) window.setTimeout(() => [old.light, old.dark].forEach((u) => u && URL.revokeObjectURL(u)), 2000);
  }
  return (
    <>
      <p className="replay-calm" data-calm hidden={!calm}>{replay.calm}</p>
      {replay.scenes.map((sc, i) => {
        const m = made[i];
        return (
          <figure className="replay-scene" key={sc.name + i}>
            <picture key={m ? m.light : "first"}>
              {sc.dark ? <source media="(prefers-color-scheme: dark)" srcSet={m?.dark ?? sc.dark} /> : null}
              <img src={m?.light ?? sc.light} alt={sc.alt} width={sc.width} height={sc.height} decoding="async" />
            </picture>
            <figcaption>
              <span className="replay-words">
                <span className="replay-name" id={`scene-${i}-name`}>{sc.name}</span>
                <span className="replay-alt">{sc.where} · {sc.how}</span>
              </span>
              {ready ? (
                <button type="button" className="replay-btn" data-again aria-describedby={`scene-${i}-name`} onClick={() => play(i)}>
                  Play it again
                </button>
              ) : null}
              <span className="replay-say" role="status" aria-live="polite">{said[i]}</span>
            </figcaption>
          </figure>
        );
      })}
    </>
  );
}
