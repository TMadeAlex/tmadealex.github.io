/*
 * The candle replay on the desk at the end of the trading page: a made-up run of
 * candles that a visitor can step back through, scrub, play, or bring back to
 * "Live", the newest candle, which keeps forming while it is watched.
 *
 * Every candle is made up by this page (a seeded random walk, lib/candles.ts), so
 * every visitor sees the same past. It is not market data, no market is named,
 * and every place that shows it says so.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { candleSeries } from "@/lib/candles";
import type { Candle } from "@/lib/candles";

/** The whole made-up run: the past the visitor can replay, and what "Live" will reach as it goes on. */
export const REPLAY: Candle[] = candleSeries(41, 900, 100);
/** Where "Live" stands when the page opens: this many candles of past behind it. */
export const LIVE_START = 420;
/** How many candles the chart shows at once, ending at the one the replay stands on. */
export const WINDOW = 60;
/** How long a candle takes to form while live, and a step while playing a replay, in milliseconds. */
const FORM = 4000;
const PLAY = 260;

export interface ReplayState {
  /** The candle the chart ends at (its index in REPLAY). */
  at: number;
  /** The newest candle there is so far. */
  newest: number;
  /** True while the chart follows the newest candle. */
  live: boolean;
  /** True while a replay plays forward on its own. */
  playing: boolean;
  /** How far the newest candle has formed, from 0 to 1 (live only). */
  forming: number;
}

/** The candle at `i` as it stands: the newest one, while live, only as far as it has formed. */
export function candleAt(i: number, state: Pick<ReplayState, "newest" | "forming">): Candle {
  const c = REPLAY[i];
  if (i !== state.newest || state.forming >= 1) return c;
  const t = Math.max(0.05, state.forming);
  const close = c.open + (c.close - c.open) * t;
  return {
    open: c.open,
    close,
    high: Math.max(c.open, close) + (c.high - Math.max(c.open, c.close)) * t,
    low: Math.min(c.open, close) - (Math.min(c.open, c.close) - c.low) * t,
  };
}

/** The candles the chart shows: WINDOW of them, ending at the replay's candle. */
export function windowOf(state: ReplayState, size = WINDOW): Candle[] {
  const end = state.at;
  const start = Math.max(0, end - size + 1);
  const out: Candle[] = [];
  for (let i = start; i <= end; i += 1) out.push(candleAt(i, state));
  return out;
}

/** The same run, five candles to one: a slower view of the same made-up price. */
export function fiveToOne(state: ReplayState, size = 36): Candle[] {
  const out: Candle[] = [];
  const end = state.at;
  const first = Math.max(0, end - size * 5 + 1);
  for (let s = first - (first % 5); s <= end; s += 5) {
    const group: Candle[] = [];
    for (let i = s; i < s + 5 && i <= end; i += 1) group.push(candleAt(i, state));
    if (!group.length) continue;
    out.push({
      open: group[0].open,
      close: group[group.length - 1].close,
      high: Math.max(...group.map((c) => c.high)),
      low: Math.min(...group.map((c) => c.low)),
    });
  }
  return out.slice(-size);
}

/**
 * The replay's state, and the moves on it. Live keeps forming the newest candle while `awake` (the desk is in
 * view); for a device that asks for less motion it still moves on, a whole candle at a time, with nothing drawn
 * in between. Playing steps forward on its own, and stops at the newest candle, which is "Live" again.
 */
export function useReplay(awake: boolean, still: boolean) {
  const [state, setState] = useState<ReplayState>({ at: LIVE_START, newest: LIVE_START, live: true, playing: false, forming: 1 });
  const born = useRef(0);

  /* Live: the newest candle forms over a few seconds, then the next one starts. */
  useEffect(() => {
    if (!awake) return;
    if (!born.current) born.current = performance.now();
    const tick = () => {
      const now = performance.now();
      const done = (now - born.current) / FORM;
      const next = done >= 1;
      if (next) born.current = now;
      setState((s) => {
        const newest = next ? Math.min(REPLAY.length - 1, s.newest + 1) : s.newest;
        const forming = still ? 1 : next ? 0 : done;
        if (newest === s.newest && Math.abs(forming - s.forming) < 0.02) return s;
        return { ...s, newest, forming, at: s.live ? newest : s.at };
      });
    };
    const timer = window.setInterval(tick, still ? 1000 : 250);
    return () => window.clearInterval(timer);
  }, [awake, still]);

  /* Playing a replay: one candle forward at a time, until it catches up. */
  useEffect(() => {
    if (!state.playing || !awake) return;
    const timer = window.setInterval(() => {
      setState((s) => {
        if (!s.playing) return s;
        const at = s.at + 1;
        if (at >= s.newest) return { ...s, at: s.newest, live: true, playing: false };
        return { ...s, at };
      });
    }, PLAY);
    return () => window.clearInterval(timer);
  }, [state.playing, awake]);

  const go = useCallback((to: number) => {
    setState((s) => {
      const at = Math.max(WINDOW - 1, Math.min(s.newest, Math.round(to)));
      return { ...s, at, live: at >= s.newest, playing: false };
    });
  }, []);
  const step = useCallback((by: number) => {
    setState((s) => {
      const at = Math.max(WINDOW - 1, Math.min(s.newest, s.at + by));
      return { ...s, at, live: at >= s.newest, playing: false };
    });
  }, []);
  const toLive = useCallback(() => setState((s) => ({ ...s, at: s.newest, live: true, playing: false })), []);
  const togglePlay = useCallback(() => {
    setState((s) => {
      if (s.playing) return { ...s, playing: false };
      /* Play from a little way back when standing on the newest candle, so there is something to watch. */
      const at = s.live ? Math.max(WINDOW - 1, s.newest - 40) : s.at;
      return { ...s, at, live: false, playing: true };
    });
  }, []);

  return { state, go, step, toLive, togglePlay };
}

export type Replay = ReturnType<typeof useReplay>;
