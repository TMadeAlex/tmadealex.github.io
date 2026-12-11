"use client";

import { useEffect, useState } from "react";
import { fiveToOne, windowOf } from "@/lib/replay";
import type { ReplayState } from "@/lib/replay";
import { layoutCandles } from "@/lib/replay-draw";

/** The drawing's own units: a desk 1600 wide, from the wall down to the arms of the chair. */
export const SCENE = { width: 1600, height: 1300 };

/** What the visitor has moved, so the drawing shows it too. */
export interface PlayState {
  /** The microphone's arm (-1 to 1) and its head (-1 to 1). */
  mic: { swing: number; tilt: number };
  /** The chair, turned from -1 to 1. */
  chair: number;
  /** The mouse on the mat, -1 to 1 each way. */
  mouse: { x: number; z: number };
  lid: boolean;
  lamp: boolean;
  /** The key that is down, if one is (an index into KEYS). */
  pressed: number | null;
}

interface ChairSceneProps {
  /** His mark, on a plate under the four screens: "TMADE", with the cyan dot after it. */
  brand: string;
  madeUp: string;
  /** The sessions, for the right-hand screen: their short names and New York times. */
  sessions: { short: string; start: string; end: string }[];
  /** The names used on his streams, for the left-hand screen. */
  names: string[];
  replay: ReplayState;
  play: PlayState;
  screens: { live: string; replay: string; slower: string; tape: string; candle: string };
  zone: string;
  yours: string;
  locale: string;
}

/* The keys of the keyboard, row by row, widening towards the front as the desk does. The last row leaves room for the long key. */
export const KEYS = [0, 1, 2, 3].flatMap((row) => {
  const left = 664 - row * 9;
  const right = 936 + row * 9;
  const width = (right - left) / 14;
  return Array.from({ length: 14 }, (_, col) => ({ row, col, x: left + col * width + 1.5, y: 824 + row * 22, w: width - 3 })).filter(
    ({ col }) => row < 3 || col < 4 || col > 9,
  );
});

/* The four screens in the middle: two by two, each 342 by 192 with its frame. */
const Q = { w: 342, h: 192, x: [452, 806], y: [170, 374] };
const inner = (x: number, y: number) => ({ x: x + 8, y: y + 8, w: Q.w - 16, h: Q.h - 16 });

const hours = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h + (m || 0) / 60;
};

/** A small chart of candles in a box: hollow closed up, filled closed down. */
function Candles({ box, candles, slots }: { box: { x: number; y: number; w: number; h: number }; candles: ReturnType<typeof windowOf>; slots: number }) {
  const laid = layoutCandles(candles, box.w, box.h, slots);
  const end = laid.candles.length ? laid.candles[laid.candles.length - 1].x + laid.body : 0;
  return (
    <g transform={`translate(${box.x} ${box.y})`}>
      {[1, 2, 3].map((k) => (
        <line key={k} x1="0" y1={(box.h * k) / 4} x2={box.w} y2={(box.h * k) / 4} className="chair-grid" />
      ))}
      <path d={laid.average} className="chair-average" />
      {laid.candles.map((c, i) => (
        <g key={i} className={c.up ? "chair-up" : "chair-down"}>
          <line x1={c.x} y1={c.high} x2={c.x} y2={c.low} />
          <rect x={c.x - laid.body / 2} y={c.top} width={laid.body} height={Math.max(c.bottom - c.top, 1)} />
        </g>
      ))}
      <line x1={end} y1={laid.last} x2={box.w} y2={laid.last} className="chair-last" />
    </g>
  );
}

/**
 * A trading desk seen from the chair, drawn for this page, as the modelled desk
 * is built (DeskGL.ts): a vertical screen at each end (the names from his
 * streams, his sessions), four in the middle (the made-up candle replay, the
 * same at five to one, the tape, the clocks), a camera on a small arm over them,
 * a softbox on its stand, a microphone on its arm, and on the desk a laptop, a
 * notebook, a keyboard, a mouse, a mug and a phone. Below the desk's edge, the
 * arms of the chair.
 *
 * It is what a visitor sees when the device asks for less motion, saves data or
 * cannot draw the model, when the visitor chose "still", and until the model is
 * ready. It is complete: the replay plays on its screen, keys go down, the
 * microphone swings, the mouse slides, the laptop's lid and the softbox answer.
 * With less motion each of those is a change, never a movement on its own.
 *
 * It is a picture only (hidden from screen readers): the objects are worked by
 * the buttons laid over it (Chair.tsx), which are a plain list in reading order.
 * Every colour comes from the stylesheet, so it follows night, morning and
 * PARTY_MODE; the screens stay dark in both looks, as monitors do.
 */
export default function ChairScene({ brand, madeUp, sessions, names, replay, play, screens, zone, yours, locale }: ChairSceneProps) {
  /* The clocks are drawn in the browser only, from its own clock: the page is built ahead of time and knows no time. */
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const first = window.setTimeout(() => setNow(new Date()), 0);
    const timer = window.setInterval(() => setNow(new Date()), 20000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, []);
  const time = (zoneName?: string) =>
    now ? new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: zoneName }).format(now) : "--:--";

  const tape = windowOf(replay).slice(-4).reverse();
  const at = replay.newest > 59 ? (replay.at - 59) / Math.max(replay.newest - 59, 1) : 1;
  const tag = replay.live ? screens.live : screens.replay;
  const q00 = inner(Q.x[0], Q.y[0]);
  const q01 = inner(Q.x[1], Q.y[0]);
  const tagX = q00.x + 16 + madeUp.length * 9 + 24 + 8;

  return (
    <svg
      className="chair-scene"
      viewBox={`0 0 ${SCENE.width} ${SCENE.height}`}
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
      data-lamp={play.lamp ? "on" : "off"}
    >
      <defs>
        {/* The slatted wall: his banner's vertical lines, made into wood. */}
        <pattern id="chair-slats" width="50" height="620" patternUnits="userSpaceOnUse">
          <rect x="0" y="0" width="39" height="620" className="chair-slat" />
          <rect x="0" y="0" width="2" height="620" className="chair-slat-edge" />
          <rect x="39" y="0" width="11" height="620" className="chair-slat-gap" />
        </pattern>
        <linearGradient id="chair-desk-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="chair-stop-desk-far" />
          <stop offset="1" className="chair-stop-desk-near" />
        </linearGradient>
        <radialGradient id="chair-spill" cx="0.5" cy="0" r="0.62">
          <stop offset="0" className="chair-stop-spill" />
          <stop offset="1" className="chair-stop-clear" />
        </radialGradient>
        <radialGradient id="chair-halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" className="chair-stop-halo" />
          <stop offset="1" className="chair-stop-clear" />
        </radialGradient>
        <radialGradient id="chair-led" cx="0.5" cy="1" r="1" gradientTransform="translate(0 0.5) scale(1 0.5)">
          <stop offset="0" className="chair-stop-led" />
          <stop offset="0.4" className="chair-stop-led-mid" />
          <stop offset="1" className="chair-stop-clear" />
        </radialGradient>
        <linearGradient id="chair-reflect" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="chair-stop-reflect" />
          <stop offset="1" className="chair-stop-clear" />
        </linearGradient>
        <radialGradient id="chair-vignette" cx="0.5" cy="0.42" r="0.75">
          <stop offset="0.55" className="chair-stop-vignette-clear" />
          <stop offset="1" className="chair-stop-vignette" />
        </radialGradient>
        <linearGradient id="chair-metal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" className="chair-stop-metal-dark" />
          <stop offset="0.45" className="chair-stop-metal-light" />
          <stop offset="1" className="chair-stop-metal-dark" />
        </linearGradient>
        <linearGradient id="chair-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="chair-stop-body-light" />
          <stop offset="0.45" className="chair-stop-body" />
          <stop offset="1" className="chair-stop-body-dark" />
        </linearGradient>
        <linearGradient id="chair-sheen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" className="chair-stop-sheen" />
          <stop offset="0.45" className="chair-stop-sheen-end" />
        </linearGradient>
        <radialGradient id="chair-lens-glass" cx="0.38" cy="0.34" r="0.75">
          <stop offset="0" className="chair-stop-lens-light" />
          <stop offset="0.55" className="chair-stop-lens" />
          <stop offset="1" className="chair-stop-lens-dark" />
        </radialGradient>
        <linearGradient id="chair-page" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" className="chair-stop-page" />
          <stop offset="1" className="chair-stop-page-gutter" />
        </linearGradient>
        <linearGradient id="chair-page-right" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" className="chair-stop-page" />
          <stop offset="1" className="chair-stop-page-gutter" />
        </linearGradient>
        <radialGradient id="chair-key-face" cx="0.5" cy="0.5" r="0.6">
          <stop offset="0" className="chair-stop-key-hot" />
          <stop offset="1" className="chair-stop-key-edge" />
        </radialGradient>
        <filter id="chair-soft" x="-40%" y="-80%" width="180%" height="260%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter id="chair-softer" x="-40%" y="-60%" width="180%" height="220%">
          <feGaussianBlur stdDeviation="26" />
        </filter>
        <clipPath id="chair-wall-clip">
          <rect x="0" y="0" width="1600" height="600" />
        </clipPath>
        <clipPath id="chair-desk-clip">
          <polygon points="100,600 1500,600 1800,1056 -200,1056" />
        </clipPath>
        {Q.y.flatMap((y, row) =>
          Q.x.map((x, col) => {
            const r = inner(x, y);
            return (
              <clipPath key={`${row}-${col}`} id={`chair-q-${row}${col}`}>
                <rect x={r.x} y={r.y} width={r.w} height={r.h} rx="3" />
              </clipPath>
            );
          }),
        )}
      </defs>

      {/* The wall: slats, the strip of light behind the desk washing up it, and the glow of the screens. */}
      <rect width="1600" height="620" className="chair-wall" />
      <rect width="1600" height="620" fill="url(#chair-slats)" />
      <g clipPath="url(#chair-wall-clip)">
        <ellipse cx="800" cy="600" rx="900" ry="380" fill="url(#chair-led)" />
        <ellipse cx="800" cy="320" rx="700" ry="260" fill="url(#chair-halo)" />
      </g>

      {/* The softbox on its stand, at the back left, turned to the seat. It goes off and on. */}
      <g className="chair-softbox">
        <rect x="196" y="250" width="8" height="360" fill="url(#chair-metal)" />
        <path d="M 200 250 L 214 214" className="chair-softbox-yoke" />
        <polygon points="132,96 300,132 288,300 140,264" className="chair-softbox-glow" filter="url(#chair-softer)" />
        <polygon points="214,214 238,206 244,222 220,232" className="chair-object" />
        <polygon points="132,96 300,132 238,206 196,176" className="chair-softbox-side" />
        <polygon points="300,132 288,300 238,206" className="chair-softbox-side chair-softbox-side-dark" />
        <polygon points="132,96 196,176 238,206 140,264" className="chair-softbox-side chair-softbox-side-dark" />
        <polygon points="140,128 284,158 274,284 146,256" className="chair-softbox-face" />
      </g>

      {/* The desk top, its light from the screens, and the screens showing faintly in it. */}
      <polygon points="100,600 1500,600 1800,1056 -200,1056" fill="url(#chair-desk-top)" />
      <polygon points="100,600 1500,600 1800,1056 -200,1056" fill="url(#chair-spill)" />
      <g clipPath="url(#chair-desk-clip)">
        <g filter="url(#chair-soft)">
          <polygon points="452,602 1148,602 1220,800 380,800" fill="url(#chair-reflect)" />
          <polygon points="296,602 440,602 420,720 250,720" fill="url(#chair-reflect)" />
          <polygon points="1160,602 1304,602 1350,720 1180,720" fill="url(#chair-reflect)" />
        </g>
      </g>
      <line x1="100" y1="600.5" x2="1500" y2="600.5" className="chair-desk-back" />

      {/* The desk mat, felt, under the keyboard and what lies beside it. */}
      <polygon points="281,790 1319,790 1422,1040 178,1040" className="chair-mat" />
      <line x1="283" y1="791" x2="1317" y2="791" className="chair-mat-edge" />

      {/* The front edge of the desk, and the dark under it. */}
      <rect x="0" y="1056" width="1600" height="36" className="chair-edge" />
      <line x1="0" y1="1056.5" x2="1600" y2="1056.5" className="chair-desk-back" />
      <rect x="0" y="1092" width="1600" height="208" className="chair-under" />

      {/* The arms of the chair, at the foot of the picture, their tops catching the screens' light. Turned, they go the other way. */}
      <g transform={`translate(${-play.chair * 46} 0)`}>
        <path d="M -20 1300 L 70 1060 Q 88 1036 130 1036 L 360 1036 Q 392 1036 380 1068 L 330 1300 Z" className="chair-arm" />
        <path d="M 1620 1300 L 1530 1060 Q 1512 1036 1470 1036 L 1240 1036 Q 1208 1036 1220 1068 L 1270 1300 Z" className="chair-arm" />
        <path d="M 104 1052 L 352 1052" className="chair-arm-light" />
        <path d="M 1496 1052 L 1248 1052" className="chair-arm-light" />
      </g>

      {/* The pole, clamped to the back of the desk, its two bars, and the small arm up to the camera. */}
      <ellipse cx="800" cy="606" rx="92" ry="9" className="chair-shadow" filter="url(#chair-soft)" />
      <rect x="791" y="150" width="18" height="446" fill="url(#chair-metal)" />
      <rect x="772" y="582" width="56" height="24" rx="5" className="chair-object" />
      <rect x="500" y="262" width="600" height="10" rx="5" className="chair-arm-bar" />
      <rect x="500" y="466" width="600" height="10" rx="5" className="chair-arm-bar" />
      <path d="M 800 154 L 812 146 L 800 140" className="chair-cam-arm" />

      {/* The glow each screen throws round itself. */}
      <g className="chair-screen-glow" filter="url(#chair-softer)">
        <polygon points="296,180 440,196 440,476 296,492" />
        <rect x="452" y="170" width="696" height="396" rx="10" />
        <polygon points="1160,196 1304,180 1304,492 1160,476" />
      </g>

      {/* The screen on the left, turned towards the chair: the names from his streams. */}
      <polygon points="296,180 440,196 440,476 296,492" className="chair-bezel" />
      <polygon points="304,190 432,204 432,468 304,482" className="chair-screen" />
      <g className="chair-screen-ink">
        {names.slice(0, 7).map((name, i) => (
          <g key={name} transform={`translate(314 ${236 + i * 34}) skewY(6)`}>
            <circle cx="4" cy="-5" r="3" className="chair-now-dot" />
            <text x="14" y="0" className="chair-screen-label chair-screen-name">
              {name}
            </text>
          </g>
        ))}
      </g>
      <polygon points="304,190 432,204 432,468 304,482" fill="url(#chair-sheen)" />

      {/* The screen on the right, turned towards the chair: a day from midnight down to midnight, with his sessions on it. */}
      <polygon points="1160,196 1304,180 1304,492 1160,476" className="chair-bezel" />
      <polygon points="1168,204 1296,190 1296,482 1168,468" className="chair-screen" />
      <g className="chair-screen-ink">
        <text x="1180" y="230" className="chair-screen-label">
          {zone}
        </text>
        {sessions.map((s) => {
          const top = 244 + (hours(s.start) / 24) * 214;
          const tall = Math.max(((hours(s.end) - hours(s.start)) / 24) * 214, 12);
          return (
            <g key={s.short}>
              <rect x="1200" y={top} width="76" height={tall} rx="4" className="chair-box" />
              <text x="1206" y={top + tall / 2 + 4} className="chair-screen-label">
                {s.short}
              </text>
            </g>
          );
        })}
      </g>
      <polygon points="1168,204 1296,190 1296,482 1168,468" fill="url(#chair-sheen)" />

      {/* The four in the middle. */}
      {Q.y.flatMap((y) => Q.x.map((x) => <rect key={`${x}-${y}`} x={x} y={y} width={Q.w} height={Q.h} rx="8" className="chair-bezel" />))}
      {Q.y.flatMap((y) =>
        Q.x.map((x) => {
          const r = inner(x, y);
          return <rect key={`s-${x}-${y}`} x={r.x} y={r.y} width={r.w} height={r.h} rx="3" className="chair-screen" />;
        }),
      )}
      {/* The replay: made-up candles, the tag saying so, and whether it is live. */}
      <g clipPath="url(#chair-q-00)">
        <Candles box={{ x: q00.x + 6, y: q00.y + 36, w: q00.w - 12, h: q00.h - 44 }} candles={windowOf(replay)} slots={60} />
        <rect x={q00.x + 8} y={q00.y + 8} width={madeUp.length * 9 + 24} height="24" rx="12" className="chair-madeup" />
        <text x={q00.x + 20} y={q00.y + 24} className="chair-madeup-text chair-madeup-small">
          {madeUp}
        </text>
        <rect x={tagX} y={q00.y + 8} width={tag.length * 9 + 34} height="24" rx="12" className={replay.live ? "chair-live" : "chair-madeup"} />
        <circle cx={tagX + 14} cy={q00.y + 20} r="4" className={replay.live ? "chair-live-dot" : "chair-now-dot"} />
        <text x={tagX + 24} y={q00.y + 24} className={replay.live ? "chair-madeup-text chair-madeup-small chair-live-text" : "chair-madeup-text chair-madeup-small"}>
          {tag}
        </text>
      </g>
      {/* The same, five candles to one. */}
      <g clipPath="url(#chair-q-01)">
        <text x={q01.x + 14} y={q01.y + 22} className="chair-screen-label">
          {screens.slower}
        </text>
        <Candles box={{ x: q01.x + 6, y: q01.y + 30, w: q01.w - 12, h: q01.h - 38 }} candles={fiveToOne(replay)} slots={36} />
      </g>
      {/* The tape: the last candles, newest first. */}
      <g clipPath="url(#chair-q-10)">
        <text x="468" y="404" className="chair-screen-label">
          {screens.tape}
        </text>
        {tape.map((c, i) => {
          const up = c.close >= c.open;
          const size = Math.min(Math.abs(c.close - c.open) * 22, 120) + 4;
          return (
            <g key={i} transform={`translate(468 ${422 + i * 34})`}>
              <text x="0" y="16" className={i === 0 ? "chair-screen-label chair-tape-new" : "chair-screen-label"}>
                {screens.candle.replace("{n}", String(replay.at + 1 - i))}
              </text>
              <rect x="150" y="5" width={size} height="12" className={up ? "chair-tape-up" : "chair-tape-down"} />
              <line x1="0" y1="27" x2="310" y2="27" className="chair-grid" />
            </g>
          );
        })}
      </g>
      {/* The clocks, and where the replay stands. */}
      <g clipPath="url(#chair-q-11)">
        <text x="822" y="408" className="chair-screen-label">
          {zone}
        </text>
        <text x="822" y="454" className="chair-clock">
          {time("America/New_York")}
        </text>
        <text x="990" y="408" className="chair-screen-label">
          {yours}
        </text>
        <text x="990" y="454" className="chair-clock">
          {time()}
        </text>
        <line x1="824" y1="530" x2="1130" y2="530" className="chair-track" />
        <line x1="824" y1="530" x2={824 + 306 * at} y2="530" className="chair-track-done" />
      </g>
      {Q.y.flatMap((y) =>
        Q.x.map((x) => {
          const r = inner(x, y);
          return <rect key={`g-${x}-${y}`} x={r.x} y={r.y} width={r.w} height={r.h} fill="url(#chair-sheen)" />;
        }),
      )}
      <text x="800" y="590" textAnchor="middle" className="chair-brand">
        {brand}
        <tspan className="chair-brand-dot">.</tspan>
      </text>

      {/* The camera on its small arm over the four screens, its lens towards the seat. */}
      <g transform="translate(756 84)">
        <rect x="16" y="0" width="34" height="14" rx="4" fill="url(#chair-body)" className="chair-object-line" />
        <rect x="0" y="10" width="88" height="48" rx="8" fill="url(#chair-body)" className="chair-object-line" />
        <rect x="1" y="26" width="86" height="24" className="chair-grip" />
        <circle cx="44" cy="34" r="22" className="chair-lens-ring" />
        <circle cx="44" cy="34" r="17" className="chair-lens" />
        <circle cx="44" cy="34" r="11" fill="url(#chair-lens-glass)" />
        <circle cx="40" cy="30" r="3" className="chair-lens-glint" />
        <circle cx="78" cy="18" r="3" className="chair-tally" />
      </g>

      {/* The microphone on a low arm from the back right of the desk, in front of the screens. Its arm swings; its head tilts. */}
      <g transform={`rotate(${play.mic.swing * 14} 1352 598)`}>
        <path d="M 1352 598 L 1318 528 L 1204 540 L 1146 520" className="chair-boom" />
        <path d="M 1349 596 L 1315 526 L 1201 538 L 1143 518" className="chair-boom-light" />
        <circle cx="1318" cy="528" r="9" className="chair-joint" />
        <circle cx="1204" cy="540" r="8" className="chair-joint" />
        <g transform={`rotate(${play.mic.tilt * 16} 1140 500)`}>
          <rect x="1114" y="380" width="52" height="116" rx="24" className="chair-mic" />
          <rect x="1114" y="380" width="52" height="116" rx="24" fill="url(#chair-metal)" opacity="0.4" />
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <line key={k} x1="1124" y1={398 + k * 12} x2="1156" y2={398 + k * 12} className="chair-grille" />
          ))}
          <ellipse cx="1140" cy="476" rx="31" ry="7" className="chair-ring" />
          <rect x="1131" y="494" width="18" height="24" className="chair-mic-neck" />
        </g>
      </g>
      <rect x="1334" y="584" width="40" height="22" rx="4" className="chair-object" />

      {/* The laptop, at the left of the mat: its lid open on the replay's controls, or shut. */}
      <ellipse cx="420" cy="798" rx="132" ry="12" className="chair-shadow" filter="url(#chair-soft)" />
      <polygon points="318,744 522,744 542,794 298,794" fill="url(#chair-body)" className="chair-object-line" />
      <polygon points="336,752 504,752 516,780 324,780" className="chair-laptop-keys" />
      {play.lid ? (
        <g>
          <polygon points="326,628 514,628 522,744 318,744" className="chair-bezel" />
          <polygon points="334,636 506,636 512,736 328,736" className="chair-screen" />
          <g className="chair-screen-ink">
            <polygon points="404,672 404,696 384,684" className="chair-laptop-glyph" />
            <polygon points="412,672 412,696 432,684" className="chair-laptop-glyph" />
            <polygon points="440,672 440,696 460,684" className="chair-laptop-glyph" />
            <line x1="346" y1="716" x2="494" y2="716" className="chair-track" />
            <line x1="346" y1="716" x2={346 + 148 * at} y2="716" className="chair-track-done" />
          </g>
          <polygon points="334,636 506,636 512,736 328,736" fill="url(#chair-sheen)" />
        </g>
      ) : (
        <polygon points="318,738 522,738 524,746 316,746" className="chair-object" />
      )}

      {/* The notebook, open, with a pen across it. */}
      <g transform="translate(362 866) rotate(-7)">
        <polygon points="-6,22 122,10 254,20 262,160 128,148 0,160" className="chair-shadow" filter="url(#chair-soft)" />
        <polygon points="0,10 120,0 128,132 6,146" fill="url(#chair-page)" />
        <polygon points="244,8 120,0 128,132 250,148" fill="url(#chair-page-right)" />
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <g key={k}>
            <line x1="16" y1={34 + k * 18} x2="110" y2={26 + k * 18} className="chair-paper-line" />
            <line x1="138" y1={26 + k * 18} x2="234" y2={32 + k * 18} className="chair-paper-line" />
          </g>
        ))}
        <line x1="124" y1="2" x2="130" y2="134" className="chair-spine" />
        <line x1="154" y1="155" x2="266" y2="63" className="chair-pen-shadow" />
        <line x1="150" y1="150" x2="262" y2="58" className="chair-pen" />
        <line x1="151" y1="147" x2="259" y2="58" className="chair-pen-light" />
      </g>

      {/* The keyboard (a key goes down when pressed) and the mouse (it slides on the mat). */}
      <ellipse cx="800" cy="918" rx="196" ry="12" className="chair-shadow" filter="url(#chair-soft)" />
      <polygon points="652,812 948,812 984,912 616,912" fill="url(#chair-body)" className="chair-object-line" />
      <polygon points="616,912 984,912 982,922 618,922" className="chair-object-front" />
      {KEYS.map(({ row, col, x, y, w }, i) => (
        <rect
          key={`${row}-${col}`}
          x={x}
          y={play.pressed === i ? y + 2 : y}
          width={w}
          height="16"
          rx="3"
          className={play.pressed === i ? "chair-key chair-key-down" : row === 0 && col === 0 ? "chair-key chair-key-first" : "chair-key"}
        />
      ))}
      <rect x="718" y="890" width="164" height="16" rx="3" className="chair-key" />
      <g transform={`translate(${play.mouse.x * 70} ${play.mouse.z * 34})`}>
        <ellipse cx="1062" cy="906" rx="34" ry="7" className="chair-shadow" filter="url(#chair-soft)" />
        <ellipse cx="1060" cy="868" rx="28" ry="38" fill="url(#chair-body)" className="chair-object-line" />
        <line x1="1060" y1="836" x2="1060" y2="854" className="chair-wheel" />
      </g>

      {/* A mug, behind the mouse: nothing opens from it, a desk has one. */}
      <ellipse cx="1002" cy="742" rx="46" ry="8" className="chair-shadow" filter="url(#chair-soft)" />
      <path d="M 1030 690 Q 1058 692 1056 712 Q 1054 730 1030 728" className="chair-mug-handle" />
      <path d="M 968 676 L 974 736 Q 1002 748 1030 736 L 1036 676 Z" className="chair-mug" />
      <path d="M 968 676 L 974 736 Q 1002 748 1030 736 L 1036 676 Z" fill="url(#chair-metal)" opacity="0.45" />
      <ellipse cx="1002" cy="676" rx="34" ry="8" className="chair-mug-top" />

      {/* The phone, face up, its screen lit with the cyan dot. */}
      <g transform="translate(1146 806) rotate(10)">
        <rect x="-2" y="8" width="122" height="200" rx="20" className="chair-shadow" filter="url(#chair-soft)" />
        <rect x="0" y="0" width="112" height="196" rx="18" fill="url(#chair-body)" className="chair-object-line" />
        <rect x="7" y="8" width="98" height="180" rx="12" className="chair-screen" />
        <circle cx="56" cy="74" r="26" className="chair-phone-glow" filter="url(#chair-soft)" />
        <circle cx="56" cy="74" r="12" className="chair-phone-dot" />
        {[0, 1, 2].map((k) => (
          <rect key={k} x="24" y={112 + k * 18} width={64 - k * 12} height="6" rx="3" className="chair-phone-line" />
        ))}
        <rect x="7" y="8" width="98" height="180" rx="12" fill="url(#chair-sheen)" />
      </g>

      {/* The edge of sight, a little darker, as from a seat. */}
      <rect width="1600" height="1300" fill="url(#chair-vignette)" />
    </svg>
  );
}
