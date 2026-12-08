"use client";

import type { CSSProperties } from "react";
import { CaretLeftIcon, CaretRightIcon, PauseIcon, PlayIcon } from "@phosphor-icons/react";
import { WINDOW } from "@/lib/replay";
import type { Replay } from "@/lib/replay";

export interface ReplayWords {
  label: string;
  back: string;
  forward: string;
  play: string;
  pause: string;
  live: string;
  position: string;
  at: string;
  now: string;
  note: string;
}

/**
 * The replay's controls: back one candle, play or pause, forward one candle, a
 * slider for where it stands, and Live. Under the desk and in the full-screen
 * workstation, on the same replay. Every control is a real button or slider, so
 * the keyboard and a screen reader have all of it: the slider says the candle
 * it stands on ("Candle 312 of 420"), or that it is live.
 */
export default function ReplayBar({ replay, words, note = true }: { replay: Replay; words: ReplayWords; note?: boolean }) {
  const { state, go, step, toLive, togglePlay } = replay;
  const low = WINDOW - 1;
  const span = Math.max(state.newest - low, 1);
  const at = (state.at - low) / span;
  const said = state.live ? words.now : words.at.replace("{n}", String(state.at + 1)).replace("{total}", String(state.newest + 1));
  return (
    <div className="replay" data-live={state.live ? "true" : undefined}>
      <div className="replay-bar" role="group" aria-label={words.label}>
        <button type="button" className="replay-round" aria-label={words.back} title={words.back} onClick={() => step(-1)}>
          <CaretLeftIcon weight="bold" aria-hidden="true" />
        </button>
        <button
          type="button"
          className="replay-round replay-play"
          aria-label={state.playing ? words.pause : words.play}
          title={state.playing ? words.pause : words.play}
          onClick={togglePlay}
        >
          {state.playing ? <PauseIcon weight="fill" aria-hidden="true" /> : <PlayIcon weight="fill" aria-hidden="true" />}
        </button>
        <button type="button" className="replay-round" aria-label={words.forward} title={words.forward} onClick={() => step(1)}>
          <CaretRightIcon weight="bold" aria-hidden="true" />
        </button>
        <input
          type="range"
          className="replay-range"
          min={low}
          max={state.newest}
          step={1}
          value={state.at}
          aria-label={words.position}
          aria-valuetext={said}
          style={{ "--at": at } as CSSProperties}
          onChange={(event) => go(Number(event.target.value))}
        />
        <button type="button" className="replay-live" aria-pressed={state.live} onClick={toLive}>
          <span className="replay-live-dot" aria-hidden="true" />
          {words.live}
        </button>
      </div>
      <p className="replay-status" aria-hidden="true">
        {said}
      </p>
      {note ? <p className="replay-note">{words.note}</p> : null}
    </div>
  );
}
