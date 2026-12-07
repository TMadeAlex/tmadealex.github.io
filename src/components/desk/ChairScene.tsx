import { candleSeries, layout } from "@/lib/candles";

/** The drawing's own units: a desk 1600 wide, from the wall down to the arms of the chair. */
export const SCENE = { width: 1600, height: 1300 };

interface ChairSceneProps {
  /** His mark, on the main screen's frame: "TMADE", with the cyan dot after it. */
  brand: string;
  /** The tag on the main screen's chart. */
  madeUp: string;
  /** The sessions' short names, for the left screen ("NY AM", "Asia"). */
  sessions: string[];
  /** The names used on his streams, for the side screen. */
  names: string[];
}

/* The made-up candles on the main screen: the site's own seeded walk, so the server and the browser draw the same ones. */
const MAIN = layout(candleSeries(23, 34), 440, 190);

/**
 * A trading desk seen from the chair, drawn for this page: three screens (the
 * sessions on the left, a made-up chart in the middle, the names from his streams
 * on the side), a microphone on its arm, and on the desk a camera, a notebook, a
 * keyboard, a mouse and a phone. Below the desk's edge, the arms of the chair.
 *
 * It is a picture only (hidden from screen readers): the objects are opened by
 * the buttons laid over it (Chair.tsx), which are a plain list in reading order.
 * Every colour comes from the stylesheet, so it follows night, morning and
 * PARTY_MODE; the screens stay dark in both looks, as monitors do.
 */
export default function ChairScene({ brand, madeUp, sessions, names }: ChairSceneProps) {
  return (
    <svg
      className="chair-scene"
      viewBox={`0 0 ${SCENE.width} ${SCENE.height}`}
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="chair-wall-lines" width="100" height="620" patternUnits="userSpaceOnUse">
          <rect x="0" y="0" width="1.5" height="620" className="chair-wall-line" />
        </pattern>
        <linearGradient id="chair-desk-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="chair-stop-desk-far" />
          <stop offset="1" className="chair-stop-desk-near" />
        </linearGradient>
        <radialGradient id="chair-spill" cx="0.5" cy="0" r="0.62">
          <stop offset="0" className="chair-stop-spill" />
          <stop offset="1" className="chair-stop-spill-end" />
        </radialGradient>
        <radialGradient id="chair-halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" className="chair-stop-halo" />
          <stop offset="1" className="chair-stop-halo-end" />
        </radialGradient>
        <radialGradient id="chair-vignette" cx="0.5" cy="0.42" r="0.75">
          <stop offset="0.6" className="chair-stop-vignette-clear" />
          <stop offset="1" className="chair-stop-vignette" />
        </radialGradient>
        <clipPath id="chair-main-clip">
          <rect x="574" y="164" width="452" height="242" rx="4" />
        </clipPath>
      </defs>

      {/* The wall, with his banner's faint vertical lines, and the glow of the screens on it. */}
      <rect width="1600" height="620" className="chair-wall" />
      <rect width="1600" height="620" fill="url(#chair-wall-lines)" />
      <ellipse cx="800" cy="300" rx="640" ry="250" fill="url(#chair-halo)" />

      {/* The desk top, its light from the screens, its front edge, and the dark under it. */}
      <polygon points="100,600 1500,600 1800,1056 -200,1056" fill="url(#chair-desk-top)" />
      <polygon points="100,600 1500,600 1800,1056 -200,1056" fill="url(#chair-spill)" />
      <line x1="100" y1="600.5" x2="1500" y2="600.5" className="chair-desk-back" />
      <rect x="0" y="1056" width="1600" height="36" className="chair-edge" />
      <line x1="0" y1="1056.5" x2="1600" y2="1056.5" className="chair-desk-back" />
      <rect x="0" y="1092" width="1600" height="208" className="chair-under" />

      {/* The arms of the chair, at the foot of the picture. */}
      <path d="M -20 1300 L 70 1176 Q 88 1152 130 1152 L 360 1152 Q 392 1152 380 1184 L 330 1300 Z" className="chair-arm" />
      <path d="M 1620 1300 L 1530 1176 Q 1512 1152 1470 1152 L 1240 1152 Q 1208 1152 1220 1184 L 1270 1300 Z" className="chair-arm" />

      {/* Stands. */}
      <rect x="784" y="436" width="32" height="154" className="chair-stand" />
      <ellipse cx="800" cy="604" rx="120" ry="16" className="chair-stand-foot" />
      <rect x="406" y="440" width="22" height="150" className="chair-stand" />
      <ellipse cx="418" cy="604" rx="80" ry="11" className="chair-stand-foot" />
      <rect x="1190" y="480" width="22" height="112" className="chair-stand" />
      <ellipse cx="1201" cy="604" rx="78" ry="11" className="chair-stand-foot" />

      {/* The left screen, turned towards the chair: his two sessions on a day's line. */}
      <polygon points="296,170 546,192 546,438 296,462" className="chair-bezel" />
      <polygon points="306,182 536,202 536,428 306,450" className="chair-screen" />
      <g className="chair-screen-ink">
        <line x1="322" y1="300" x2="522" y2="306" className="chair-grid" />
        <line x1="322" y1="372" x2="522" y2="372" className="chair-grid" />
        {/* A day, midnight to midnight; the boxes sit where his sessions do in New York time. */}
        <polygon points="391,262 410,263 410,360 391,361" className="chair-box" />
        <polygon points="472,272 489,273 489,350 472,351" className="chair-box" />
        <text x="384" y="252" className="chair-screen-label">
          {sessions[0] ?? ""}
        </text>
        <text x="462" y="262" className="chair-screen-label">
          {sessions[1] ?? ""}
        </text>
        <line x1="352" y1="236" x2="352" y2="404" className="chair-now" />
        <circle cx="352" cy="236" r="4" className="chair-now-dot" />
      </g>

      {/* The main screen: a made-up chart, and its tag saying so. */}
      <rect x="560" y="150" width="480" height="288" rx="10" className="chair-bezel" />
      <text x="800" y="429" textAnchor="middle" className="chair-brand">
        {brand}
        <tspan className="chair-brand-dot">.</tspan>
      </text>
      <rect x="574" y="164" width="452" height="242" rx="4" className="chair-screen" />
      <g clipPath="url(#chair-main-clip)">
        <g transform="translate(580 196)">
          {[0, 1, 2, 3].map((k) => (
            <line key={k} x1="0" y1={k * 60 + 10} x2="440" y2={k * 60 + 10} className="chair-grid" />
          ))}
          <path d={MAIN.line} className="chair-average" />
          {MAIN.candles.map((c, i) => (
            <g key={i} className={c.up ? "chair-up" : "chair-down"}>
              <line x1={c.x} y1={c.wickTop} x2={c.x} y2={c.wickBottom} />
              <rect x={c.x - MAIN.step * 0.3} y={c.bodyTop} width={MAIN.step * 0.6} height={c.bodyHeight} />
            </g>
          ))}
        </g>
        <rect x="586" y="174" width={madeUp.length * 11 + 30} height="30" rx="15" className="chair-madeup" />
        <text x="601" y="194.5" className="chair-madeup-text">
          {madeUp}
        </text>
      </g>
      <rect x="560" y="150" width="480" height="288" rx="10" className="chair-glass" />

      {/* The side screen, upright and turned towards the chair: the names from his streams. */}
      <polygon points="1098,134 1304,112 1304,500 1098,478" className="chair-bezel" />
      <polygon points="1108,146 1294,126 1294,488 1108,466" className="chair-screen" />
      <g className="chair-screen-ink">
        {/* Up to seven names: six at the first spacing, seven a little closer, so the last stays on the screen. */}
        {names.slice(0, 7).map((name, i) => (
          <g key={name} transform={`translate(1124 ${178 + i * (names.length > 6 ? 40 : 46)}) skewY(-6)`}>
            <circle cx="4" cy="-5" r="3.5" className="chair-now-dot" />
            <text x="16" y="0" className="chair-screen-label chair-screen-name">
              {name}
            </text>
            <line x1="16" y1="12" x2={16 + Math.min(name.length * 9, 130)} y2="12" className="chair-grid" />
          </g>
        ))}
      </g>

      {/* The microphone on its arm, between the main screen and the side screen. */}
      <path d="M 1150 -10 L 1090 112 L 1072 352" className="chair-boom" />
      <circle cx="1090" cy="112" r="9" className="chair-joint" />
      <rect x="1044" y="352" width="56" height="124" rx="26" className="chair-mic" />
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <line key={k} x1="1054" y1={372 + k * 13} x2="1090" y2={372 + k * 13} className="chair-grille" />
      ))}
      <rect x="1062" y="476" width="20" height="26" className="chair-mic-neck" />

      {/* The camera, on the left of the desk, its lens towards the room. */}
      <g transform="translate(330 676)">
        <rect x="0" y="22" width="178" height="104" rx="14" className="chair-object" />
        <rect x="28" y="4" width="62" height="26" rx="6" className="chair-object" />
        <rect x="128" y="10" width="30" height="16" rx="4" className="chair-object-hi" />
        <circle cx="100" cy="76" r="50" className="chair-lens-ring" />
        <circle cx="100" cy="76" r="38" className="chair-lens" />
        <circle cx="100" cy="76" r="20" className="chair-lens-glass" />
        <circle cx="90" cy="66" r="6" className="chair-lens-glint" />
      </g>

      {/* The notebook, open, with a pen across it. */}
      <g transform="translate(362 866) rotate(-7)">
        <polygon points="0,10 120,0 128,132 6,146" className="chair-paper" />
        <polygon points="120,0 244,8 250,148 128,132" className="chair-paper" />
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <g key={k}>
            <line x1="16" y1={34 + k * 18} x2="110" y2={26 + k * 18} className="chair-paper-line" />
            <line x1="138" y1={26 + k * 18} x2="234" y2={32 + k * 18} className="chair-paper-line" />
          </g>
        ))}
        <line x1="124" y1="2" x2="130" y2="134" className="chair-spine" />
        <line x1="150" y1="150" x2="262" y2="58" className="chair-pen" />
      </g>

      {/* The keyboard and the mouse. */}
      <polygon points="652,812 948,812 984,912 616,912" className="chair-object" />
      {[0, 1, 2, 3].map((row) => (
        <line
          key={row}
          x1={660 - row * 9}
          y1={830 + row * 22}
          x2={940 + row * 9}
          y2={830 + row * 22}
          className="chair-keys"
        />
      ))}
      <ellipse cx="1060" cy="868" rx="28" ry="38" className="chair-object" />
      <line x1="1060" y1="834" x2="1060" y2="856" className="chair-keys" />

      {/* The phone, face up, its screen lit with the cyan dot. */}
      <g transform="translate(1146 806) rotate(10)">
        <rect x="0" y="0" width="112" height="196" rx="18" className="chair-object" />
        <rect x="7" y="8" width="98" height="180" rx="12" className="chair-screen" />
        <circle cx="56" cy="74" r="12" className="chair-phone-dot" />
        {[0, 1, 2].map((k) => (
          <rect key={k} x="24" y={112 + k * 18} width={64 - k * 12} height="6" rx="3" className="chair-phone-line" />
        ))}
      </g>


      {/* The edge of sight, a little darker, as from a seat. */}
      <rect width="1600" height="1300" fill="url(#chair-vignette)" />
    </svg>
  );
}
