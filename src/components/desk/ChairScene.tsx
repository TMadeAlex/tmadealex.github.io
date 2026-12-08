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

/* The keys of the keyboard, row by row, widening towards the front as the desk does. The last row leaves room for the long key. */
const KEYS = [0, 1, 2, 3].flatMap((row) => {
  const left = 664 - row * 9;
  const right = 936 + row * 9;
  const width = (right - left) / 14;
  return Array.from({ length: 14 }, (_, col) => ({ row, col, x: left + col * width + 1.5, y: 824 + row * 22, w: width - 3 })).filter(
    ({ col }) => row < 3 || col < 4 || col > 9,
  );
});

/**
 * A trading desk seen from the chair, drawn for this page: three screens on
 * their arms (the sessions on the left, a made-up chart in the middle, the names
 * from his streams on the side), a key light on its pole, a microphone on its
 * arm, and on the desk mat a camera, a notebook, a keyboard, a mouse, a mug and
 * a phone. Below the desk's edge, the arms of the chair.
 *
 * It is lit as the modelled desk is (DeskGL.ts): the screens are the main light,
 * a strip behind the desk washes the slatted wall in his cyan, each screen shows
 * faintly in the desk's top, and every object has a soft shadow where it sits.
 * It is what a visitor sees when the device asks for less motion, saves data or
 * cannot draw the model, and until the model is ready.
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
        <clipPath id="chair-main-clip">
          <rect x="574" y="164" width="452" height="242" rx="4" />
        </clipPath>
        <clipPath id="chair-wall-clip">
          <rect x="0" y="0" width="1600" height="600" />
        </clipPath>
        <clipPath id="chair-desk-clip">
          <polygon points="100,600 1500,600 1800,1056 -200,1056" />
        </clipPath>
      </defs>

      {/* The wall: slats, the strip of light behind the desk washing up it, and the glow of the screens. */}
      <rect width="1600" height="620" className="chair-wall" />
      <rect width="1600" height="620" fill="url(#chair-slats)" />
      <g clipPath="url(#chair-wall-clip)">
        <ellipse cx="800" cy="600" rx="900" ry="380" fill="url(#chair-led)" />
        <ellipse cx="800" cy="300" rx="640" ry="250" fill="url(#chair-halo)" />
      </g>

      {/* The key light on its pole, at the back left, turned to the seat. */}
      <rect x="150" y="262" width="9" height="340" fill="url(#chair-metal)" />
      <rect x="64" y="124" width="204" height="150" rx="16" className="chair-key-glow" filter="url(#chair-softer)" />
      <rect x="78" y="136" width="176" height="122" rx="12" className="chair-bezel" />
      <rect x="86" y="144" width="160" height="106" rx="7" fill="url(#chair-key-face)" />

      {/* The desk top, its light from the screens, and each screen showing faintly in it. */}
      <polygon points="100,600 1500,600 1800,1056 -200,1056" fill="url(#chair-desk-top)" />
      <polygon points="100,600 1500,600 1800,1056 -200,1056" fill="url(#chair-spill)" />
      <g clipPath="url(#chair-desk-clip)">
        <g filter="url(#chair-soft)">
          <polygon points="580,602 1020,602 1076,790 524,790" fill="url(#chair-reflect)" />
          <polygon points="292,602 546,602 536,740 236,740" fill="url(#chair-reflect)" />
          <polygon points="1098,602 1306,602 1372,740 1110,740" fill="url(#chair-reflect)" />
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

      {/* The arms of the chair, at the foot of the picture, their tops catching the screens' light. */}
      <path d="M -20 1300 L 70 1176 Q 88 1152 130 1152 L 360 1152 Q 392 1152 380 1184 L 330 1300 Z" className="chair-arm" />
      <path d="M 1620 1300 L 1530 1176 Q 1512 1152 1470 1152 L 1240 1152 Q 1208 1152 1220 1184 L 1270 1300 Z" className="chair-arm" />
      <path d="M 104 1168 L 352 1168" className="chair-arm-light" />
      <path d="M 1496 1168 L 1248 1168" className="chair-arm-light" />

      {/* One pole, clamped to the back of the desk, and the arm that carries the three screens. */}
      <ellipse cx="800" cy="606" rx="92" ry="9" className="chair-shadow" filter="url(#chair-soft)" />
      <rect x="789" y="300" width="22" height="296" fill="url(#chair-metal)" />
      <rect x="772" y="582" width="56" height="24" rx="5" className="chair-object" />
      <rect x="420" y="318" width="780" height="14" rx="7" className="chair-arm-bar" />

      {/* The glow each screen throws round itself. */}
      <g className="chair-screen-glow" filter="url(#chair-softer)">
        <polygon points="296,170 546,192 546,438 296,462" />
        <rect x="560" y="150" width="480" height="288" rx="10" />
        <polygon points="1098,134 1304,112 1304,500 1098,478" />
      </g>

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
      <polygon points="306,182 536,202 536,428 306,450" fill="url(#chair-sheen)" />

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
        <rect x="574" y="164" width="452" height="242" fill="url(#chair-sheen)" />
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
      <polygon points="1108,146 1294,126 1294,488 1108,466" fill="url(#chair-sheen)" />

      {/* The microphone on its arm, between the main screen and the side screen. */}
      <path d="M 1150 -10 L 1090 112 L 1072 352" className="chair-boom" />
      <path d="M 1147 -10 L 1087 112 L 1069 352" className="chair-boom-light" />
      <circle cx="1090" cy="112" r="10" className="chair-joint" />
      <rect x="1044" y="352" width="56" height="124" rx="26" className="chair-mic" />
      <rect x="1044" y="352" width="56" height="124" rx="26" fill="url(#chair-metal)" opacity="0.4" />
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <line key={k} x1="1054" y1={372 + k * 13} x2="1090" y2={372 + k * 13} className="chair-grille" />
      ))}
      <ellipse cx="1072" cy="456" rx="33" ry="7" className="chair-ring" />
      <rect x="1062" y="476" width="20" height="26" className="chair-mic-neck" />

      {/* The camera, at the back left of the mat, its lens towards the room. */}
      <ellipse cx="420" cy="806" rx="112" ry="13" className="chair-shadow" filter="url(#chair-soft)" />
      <g transform="translate(330 676)">
        <rect x="28" y="4" width="62" height="26" rx="6" fill="url(#chair-body)" className="chair-object-line" />
        <rect x="128" y="10" width="30" height="16" rx="4" className="chair-object-hi" />
        <rect x="0" y="22" width="178" height="104" rx="14" fill="url(#chair-body)" className="chair-object-line" />
        <rect x="1" y="54" width="176" height="52" className="chair-grip" />
        <circle cx="100" cy="76" r="50" className="chair-lens-ring" />
        <circle cx="100" cy="76" r="42" className="chair-lens" />
        <circle cx="100" cy="76" r="33" className="chair-lens-ring" />
        <circle cx="100" cy="76" r="24" fill="url(#chair-lens-glass)" />
        <circle cx="91" cy="67" r="6" className="chair-lens-glint" />
        <circle cx="110" cy="86" r="2.5" className="chair-lens-glint" />
      </g>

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

      {/* The keyboard and the mouse. */}
      <ellipse cx="800" cy="918" rx="196" ry="12" className="chair-shadow" filter="url(#chair-soft)" />
      <polygon points="652,812 948,812 984,912 616,912" fill="url(#chair-body)" className="chair-object-line" />
      <polygon points="616,912 984,912 982,922 618,922" className="chair-object-front" />
      {KEYS.map(({ row, col, x, y, w }) => (
        <rect
          key={`${row}-${col}`}
          x={x}
          y={y}
          width={w}
          height="16"
          rx="3"
          className={row === 0 && col === 0 ? "chair-key chair-key-first" : "chair-key"}
        />
      ))}
      <rect x="718" y="890" width="164" height="16" rx="3" className="chair-key" />
      <ellipse cx="1062" cy="906" rx="34" ry="7" className="chair-shadow" filter="url(#chair-soft)" />
      <ellipse cx="1060" cy="868" rx="28" ry="38" fill="url(#chair-body)" className="chair-object-line" />
      <line x1="1060" y1="836" x2="1060" y2="854" className="chair-wheel" />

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
