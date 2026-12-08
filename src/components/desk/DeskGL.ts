/*
 * The desk at the end of the trading page, modelled for this page with three.js
 * and lit the way a streamer's desk is lit at night: the screens are the main
 * light, an LED strip behind the desk washes the slatted wall in his cyan, and a
 * softbox on a stand lights the seat. In the morning look the same desk stands
 * in daylight from a window on the left.
 *
 * The screens: a vertical one at each end (the names from his streams on the
 * left, his sessions on the right), four in the middle (the made-up candle
 * replay, the same at five to one, the tape of candles, and the clocks), and a
 * laptop that shows the replay's controls. A camera on a small arm over the four
 * screens is his webcam, as a photographer's would be.
 *
 * Things answer the visitor (Chair.tsx passes the pointer and the keys on): the
 * microphone's arm swings and its head tilts, the chair turns, keys go down,
 * the mouse slides on the mat, the laptop's lid opens and closes, the softbox
 * goes off and on, and the camera turns a little towards the pointer.
 *
 * Nothing here is a picture or a model from anywhere else: every object is built
 * from boxes, cylinders and spheres in this file, and every texture (the felt of
 * the desk mat, the grain of the slats, the screens, the notebook's ruled lines)
 * is drawn on a canvas here. The candles are made up by the page (lib/replay.ts).
 *
 * Chair.tsx loads this file only when the desk comes near, and only where the
 * device can draw it: never for less motion, a data saver or no WebGL. It reports
 * where each object is on the screen (rects), so the real buttons laid over the
 * picture sit on the objects.
 *
 * It keeps itself up. It draws no more pixels than its budget, whatever the
 * screen. If frames come slowly it draws fewer pixels, a step at a time, and
 * more again once they are quick; only when the smallest step is still slow does
 * it say so (onSlow), and it goes on drawing. If the browser takes its drawing
 * context away (onLost), useDeskGL.ts shows the drawing for a moment and builds
 * the desk again on a fresh canvas.
 */
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  Box3,
  BoxGeometry,
  CanvasTexture,
  CapsuleGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  PCFShadowMap,
  PMREMGenerator,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Quaternion,
  RectAreaLight,
  RepeatWrapping,
  SRGBColorSpace,
  Scene,
  SphereGeometry,
  SpotLight,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import type { Candle } from "@/lib/candles";
import { paintCandles } from "@/lib/replay-draw";

/** The seven objects that open something (a panel, or the way off the desk), then the five that are only for play. */
export type DeskKind =
  | "screen"
  | "sessions"
  | "names"
  | "notebook"
  | "mic"
  | "camera"
  | "phone"
  | "chair"
  | "keyboard"
  | "mouse"
  | "laptop"
  | "lamp";

export interface DeskRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The colours the desk is lit and made in, read from the page's own (so PARTY_MODE and the looks follow). */
export interface DeskColors {
  look: "night" | "morning";
  dot: string;
  deep: string;
  mid: string;
  tint: string;
  primary: string;
}

/**
 * How much the desk draws. "full": every light, soft shadows, smooth edges, up to about 3.6 million pixels.
 * "lighter": no shadow maps, no light from the screens' faces, no smoothing, up to about 1.4 million pixels.
 */
export type DeskLevel = "full" | "lighter";

/** What the replay screens show: the candles up to where the replay stands, and where that is. */
export interface ReplayView {
  candles: Candle[];
  slower: Candle[];
  /** The candle the replay stands on, the newest there is, and whether it follows the newest. */
  at: number;
  newest: number;
  live: boolean;
  playing: boolean;
}

export interface DeskWords {
  brand: string;
  madeUp: string;
  /** "New York" and "Your time", for the clocks. */
  zone: string;
  yours: string;
  /** The small words on the screens. */
  live: string;
  replay: string;
  slower: string;
  tape: string;
  candle: string;
  sessions: { short: string; start: string; end: string }[];
  names: string[];
  locale: string;
}

export interface DeskOptions {
  canvas: HTMLCanvasElement;
  level: DeskLevel;
  colors: DeskColors;
  words: DeskWords;
  fonts: { sans: string; mono: string };
  onRects: (rects: Record<DeskKind, DeskRect>) => void;
  /** The first picture is on the screen. */
  onReady: () => void;
  /** Frames stay slow even at the fewest pixels. Said once; the desk goes on drawing. */
  onSlow: () => void;
  /** The browser took the drawing context away. The desk has stopped; it can be built again on a fresh canvas. */
  onLost: () => void;
}

export interface DeskGL {
  resize: (width: number, height: number, dpr: number) => void;
  /** How far the desk has come into view, from 0 (just below) to 1 (in front of the visitor). */
  setProgress: (p: number) => void;
  /** Where the pointer is over the view, from -1 to 1 each way; null when it leaves. */
  setPointer: (x: number | null, y?: number) => void;
  setHover: (kind: DeskKind | null) => void;
  setColors: (colors: DeskColors) => void;
  setVisible: (visible: boolean) => void;
  setReplay: (view: ReplayView) => void;
  /** The microphone's arm: how far it has swung (-1 to 1) and how far its head tilts (-1 to 1). */
  setMic: (swing: number, tilt: number) => void;
  /** The chair: how far it is turned (-1 to 1). */
  setChair: (turn: number) => void;
  /** One key goes down for a moment. */
  pressKey: (which: number) => void;
  /** The mouse on the mat, from -1 to 1 each way. */
  setMouse: (x: number, z: number) => void;
  setLid: (open: boolean) => void;
  setLamp: (on: boolean) => void;
  dispose: () => void;
}

/* ---------------------------------------------------------------- small helpers */

/* The package comes without types (three.d.ts): these stand for its own kinds of thing. */
type V3 = InstanceType<typeof Vector3>;
type Obj = InstanceType<typeof Object3D>;

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: string, b: string, t: number) => new Color(a).lerp(new Color(b), t);

/** A canvas of the given size, and its 2D context. */
function sheet(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width);
  canvas.height = Math.round(height);
  const g = canvas.getContext("2d") as CanvasRenderingContext2D;
  return { canvas, g };
}

/** A seeded random walk, so every visit draws the same grain. */
function grainRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fine speckle, for the felt of the desk mat and the satin of the desk: a bump and roughness map. */
function speckle(size: number, seed: number, strength: number) {
  const { canvas, g } = sheet(size, size);
  const random = grainRandom(seed);
  const image = g.createImageData(size, size);
  for (let i = 0; i < size * size; i += 1) {
    const v = 128 + (random() - 0.5) * 255 * strength;
    image.data[i * 4] = v;
    image.data[i * 4 + 1] = v;
    image.data[i * 4 + 2] = v;
    image.data[i * 4 + 3] = 255;
  }
  g.putImageData(image, 0, 0);
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  return texture;
}

/** Long grain running up a slat: a map that darkens and lightens the slat's colour a little. */
function slatGrain() {
  const { canvas, g } = sheet(64, 512);
  const random = grainRandom(7);
  g.fillStyle = "#d8d8d8";
  g.fillRect(0, 0, 64, 512);
  for (let i = 0; i < 90; i += 1) {
    const x = random() * 64;
    g.strokeStyle = `rgba(${random() < 0.5 ? "255,255,255" : "0,0,0"},${0.04 + random() * 0.08})`;
    g.lineWidth = 0.6 + random() * 2.2;
    g.beginPath();
    g.moveTo(x, 0);
    for (let y = 0; y <= 512; y += 32) g.lineTo(x + Math.sin(y * 0.02 + i) * (0.6 + random()), y);
    g.stroke();
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = texture.wrapT = RepeatWrapping;
  return texture;
}

/** A soft round shadow, dark in the middle: laid under each object where it meets the desk. */
function blobTexture() {
  const { canvas, g } = sheet(128, 128);
  const gradient = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(0,0,0,1)");
  gradient.addColorStop(0.45, "rgba(0,0,0,0.55)");
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gradient;
  g.fillRect(0, 0, 128, 128);
  return new CanvasTexture(canvas);
}

/** The glow of the strip of light on the wall behind the desk: brightest along the desk's back edge, fading up and to the sides. */
function glowTexture() {
  const { canvas, g } = sheet(256, 128);
  const gradient = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.35, "rgba(255,255,255,0.5)");
  gradient.addColorStop(0.7, "rgba(255,255,255,0.14)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gradient;
  g.fillRect(0, 0, 256, 128);
  return new CanvasTexture(canvas);
}

/** The softbox's lit cloth: brightest in the middle, a little darker at its seams, as a diffuser is. */
function clothTexture() {
  const { canvas, g } = sheet(256, 256);
  const gradient = g.createRadialGradient(128, 128, 10, 128, 128, 180);
  gradient.addColorStop(0, "#ffffff");
  gradient.addColorStop(0.7, "#e4e4e4");
  gradient.addColorStop(1, "#a8a8a8");
  g.fillStyle = gradient;
  g.fillRect(0, 0, 256, 256);
  /* The grid of black cloth over the face (an egg crate), which keeps a softbox's light pointing forward. */
  g.strokeStyle = "rgba(0,0,0,0.34)";
  g.lineWidth = 3;
  for (let k = 1; k < 6; k += 1) {
    g.beginPath();
    g.moveTo((256 * k) / 6, 0);
    g.lineTo((256 * k) / 6, 256);
    g.moveTo(0, (256 * k) / 6);
    g.lineTo(256, (256 * k) / 6);
    g.stroke();
  }
  g.strokeStyle = "rgba(0,0,0,0.6)";
  g.lineWidth = 10;
  g.strokeRect(5, 5, 246, 246);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** A rod from one point to another, as a cylinder. */
function rod(from: V3, to: V3, radius: number, material: unknown, segments = 16) {
  const length = from.distanceTo(to);
  const mesh = new Mesh(new CylinderGeometry(radius, radius, length, segments), material);
  mesh.position.copy(from).add(to).multiplyScalar(0.5);
  mesh.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), to.clone().sub(from).normalize()));
  mesh.castShadow = true;
  return mesh;
}

/** Moves an object made in the world's frame into a group whose origin is `at`, keeping where it stands. */
function adopt(group: Obj, thing: Obj, at: V3) {
  thing.position.sub(at);
  group.add(thing);
  return thing;
}

/* ---------------------------------------------------------------- the desk */

export function createDesk(options: DeskOptions): DeskGL {
  const { canvas, words, fonts, level: quality } = options;
  const full = quality === "full";
  let colors = options.colors;

  const renderer = new WebGLRenderer({ canvas, antialias: full, alpha: false, powerPreference: "high-performance" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = full;
  renderer.shadowMap.type = PCFShadowMap;
  RectAreaLightUniformsLib.init();

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  room.dispose?.();

  const camera = new PerspectiveCamera(36, 16 / 10, 0.05, 20);
  const disposables: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(thing: T) => {
    disposables.push(thing);
    return thing;
  };

  /* ---- materials, coloured by paint() below */

  const felt = keep(speckle(256, 11, 0.9));
  felt.repeat.set(6, 3);
  const satin = keep(speckle(256, 5, 0.35));
  satin.repeat.set(4, 2);
  const grain = keep(slatGrain());
  const blob = keep(blobTexture());
  const glow = keep(glowTexture());
  const cloth = keep(clothTexture());

  const M = {
    wall: keep(new MeshStandardMaterial({ roughness: 0.82, metalness: 0, map: grain })),
    backing: keep(new MeshStandardMaterial({ roughness: 1, metalness: 0 })),
    floor: keep(new MeshStandardMaterial({ roughness: 0.9, metalness: 0 })),
    desk: keep(new MeshStandardMaterial({ roughness: 0.4, metalness: 0.05, roughnessMap: satin, bumpMap: satin, bumpScale: 0.15 })),
    mat: keep(new MeshStandardMaterial({ roughness: 1, metalness: 0, bumpMap: felt, bumpScale: 0.3 })),
    metal: keep(new MeshStandardMaterial({ roughness: 0.32, metalness: 0.85 })),
    housing: keep(new MeshStandardMaterial({ roughness: 0.45, metalness: 0.25 })),
    keycap: keep(new MeshStandardMaterial({ roughness: 0.62, metalness: 0 })),
    accent: keep(new MeshStandardMaterial({ roughness: 0.5, metalness: 0 })),
    rubber: keep(new MeshStandardMaterial({ roughness: 0.85, metalness: 0 })),
    foam: keep(new MeshStandardMaterial({ roughness: 1, metalness: 0, bumpMap: felt, bumpScale: 2.4 })),
    fabric: keep(new MeshStandardMaterial({ roughness: 0.95, metalness: 0, bumpMap: felt, bumpScale: 0.8, side: 2 })),
    glass: keep(
      full
        ? new MeshPhysicalMaterial({ roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, iridescence: 0.8, iridescenceIOR: 1.6 })
        : new MeshStandardMaterial({ roughness: 0.08, metalness: 0.2 }),
    ),
    paper: keep(new MeshStandardMaterial({ roughness: 0.92, metalness: 0 })),
    cover: keep(new MeshStandardMaterial({ roughness: 0.7, metalness: 0 })),
    pen: keep(new MeshStandardMaterial({ roughness: 0.25, metalness: 0.7 })),
    diffuser: keep(new MeshStandardMaterial({ roughness: 1, metalness: 0, map: cloth, emissiveMap: cloth, emissiveIntensity: 1 })),
    strip: keep(new MeshBasicMaterial({ toneMapped: false })),
    halo: keep(new MeshBasicMaterial({ map: glow, transparent: true, blending: AdditiveBlending, depthWrite: false })),
    cup: keep(new MeshStandardMaterial({ roughness: 0.28, metalness: 0 })),
    coffee: keep(new MeshStandardMaterial({ roughness: 0.12, metalness: 0 })),
    shadow: keep(new MeshBasicMaterial({ color: 0x000000, transparent: true, depthWrite: false, alphaMap: blob })),
  };

  /* ---- the screens: canvases, redrawn when the colours change and as the replay moves */

  const S = full ? 1 : 0.6;
  const screens = {
    chart: sheet(1280 * S, 720 * S),
    slower: sheet(1024 * S, 576 * S),
    tape: sheet(1024 * S, 576 * S),
    clock: sheet(1024 * S, 576 * S),
    names: sheet(540 * S, 960 * S),
    sessions: sheet(540 * S, 960 * S),
    laptop: sheet(800 * S, 500 * S),
    phone: sheet(200, 420),
    page: sheet(300, 420),
    brand: sheet(512, 64),
  };
  const textures = Object.fromEntries(
    Object.entries(screens).map(([key, { canvas: c }]) => {
      const texture = keep(new CanvasTexture(c));
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      return [key, texture];
    }),
  ) as Record<keyof typeof screens, InstanceType<typeof CanvasTexture>>;

  let replay: ReplayView = { candles: [], slower: [], at: 0, newest: 0, live: true, playing: false };

  const screenInk = () => ({
    ground: mix(colors.deep, "#000000", 0.42).getStyle(),
    ground2: mix(colors.deep, "#000000", 0.2).getStyle(),
    grid: "rgba(230,250,250,0.07)",
    text: "rgba(230,250,250,0.84)",
    faint: "rgba(230,250,250,0.44)",
    dot: colors.dot,
    mid: colors.mid,
    down: mix(colors.tint, colors.mid, 0.38).getStyle(),
  });

  const chartInk = () => {
    const ink = screenInk();
    return { grid: ink.grid, up: ink.dot, down: ink.down, line: mix(colors.mid, colors.dot, 0.35).getStyle(), last: ink.dot };
  };

  /** The ground of a screen, with a thin bar along its top as a platform has, and a title in it. */
  function ground(g: CanvasRenderingContext2D, W: number, H: number, title: string) {
    const ink = screenInk();
    const u = W / 1024;
    const back = g.createLinearGradient(0, 0, 0, H);
    back.addColorStop(0, ink.ground2);
    back.addColorStop(1, ink.ground);
    g.fillStyle = back;
    g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(230,250,250,0.05)";
    g.fillRect(0, 0, W, 48 * u);
    g.fillStyle = ink.faint;
    g.font = `500 ${20 * u}px ${fonts.mono}`;
    g.textBaseline = "middle";
    g.fillText(title, 24 * u, 25 * u);
    g.textBaseline = "alphabetic";
    return { ink, u };
  }

  /** The tag that says the candles are made up, and whether the chart is live or a replay. */
  function tags(g: CanvasRenderingContext2D, x: number, y: number, u: number) {
    g.font = `500 ${24 * u}px ${fonts.mono}`;
    const madeW = g.measureText(words.madeUp).width + 40 * u;
    g.fillStyle = mix(colors.dot, colors.deep, 0.82).getStyle();
    g.strokeStyle = colors.dot;
    g.lineWidth = 2 * u;
    g.beginPath();
    g.roundRect(x, y, madeW, 40 * u, 20 * u);
    g.fill();
    g.stroke();
    g.fillStyle = "rgba(230,250,250,0.95)";
    g.textBaseline = "middle";
    g.fillText(words.madeUp, x + 20 * u, y + 21 * u);
    const state = replay.live ? words.live : words.replay;
    const stateW = g.measureText(state).width + 54 * u;
    const sx = x + madeW + 12 * u;
    g.fillStyle = replay.live ? colors.dot : "rgba(230,250,250,0.12)";
    g.beginPath();
    g.roundRect(sx, y, stateW, 40 * u, 20 * u);
    g.fill();
    g.fillStyle = replay.live ? mix(colors.deep, "#000000", 0.5).getStyle() : "rgba(230,250,250,0.9)";
    g.beginPath();
    g.arc(sx + 20 * u, y + 20 * u, 6 * u, 0, Math.PI * 2);
    g.fill();
    g.fillText(state, sx + 34 * u, y + 21 * u);
    g.textBaseline = "alphabetic";
  }

  function drawChart() {
    const { g, canvas: c } = screens.chart;
    const W = c.width;
    const H = c.height;
    const { u } = ground(g, W, H, words.brand);
    paintCandles(g, { x: 30 * u, y: 70 * u, w: W - 60 * u, h: H - 110 * u }, replay.candles, chartInk(), u * 1.25, 60);
    tags(g, 42 * u, 82 * u, u * 1.1);
    textures.chart.needsUpdate = true;
  }

  function drawSlower() {
    const { g, canvas: c } = screens.slower;
    const W = c.width;
    const H = c.height;
    const { u } = ground(g, W, H, words.slower);
    paintCandles(g, { x: 26 * u, y: 66 * u, w: W - 52 * u, h: H - 96 * u }, replay.slower, chartInk(), u, 36);
    textures.slower.needsUpdate = true;
  }

  /** The tape: the last candles as a list, newest at the top, each with a little drawn candle (hollow up, filled down). */
  function drawTape() {
    const { g, canvas: c } = screens.tape;
    const W = c.width;
    const H = c.height;
    const { ink, u } = ground(g, W, H, words.tape);
    const rows = 9;
    const list = replay.candles.slice(-rows).reverse();
    list.forEach((candle, i) => {
      const y = 80 * u + i * 54 * u;
      const up = candle.close >= candle.open;
      const n = replay.at - i + 1;
      g.fillStyle = i === 0 ? ink.text : ink.faint;
      g.font = `500 ${24 * u}px ${fonts.mono}`;
      g.fillText(words.candle.replace("{n}", String(n)), 30 * u, y + 32 * u);
      /* The candle, drawn small: its body as long as its move. */
      const size = Math.min(Math.abs(candle.close - candle.open) * 60, 380) * u + 6 * u;
      const x = W * 0.42;
      if (up) {
        g.strokeStyle = colors.dot;
        g.lineWidth = 2.5 * u;
        g.strokeRect(x, y + 14 * u, size, 22 * u);
      } else {
        g.fillStyle = ink.down;
        g.fillRect(x, y + 14 * u, size, 22 * u);
      }
      g.strokeStyle = ink.grid;
      g.lineWidth = 1.5 * u;
      g.beginPath();
      g.moveTo(24 * u, y + 50 * u);
      g.lineTo(W - 24 * u, y + 50 * u);
      g.stroke();
    });
    textures.tape.needsUpdate = true;
  }

  /** The clocks: New York's time and the visitor's own, from the browser's own clock, and where the replay stands. */
  function drawClock() {
    const { g, canvas: c } = screens.clock;
    const W = c.width;
    const H = c.height;
    const { ink, u } = ground(g, W, H, `${words.zone} · ${words.yours}`);
    const now = new Date();
    const time = (zone?: string) =>
      new Intl.DateTimeFormat(words.locale, { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: zone }).format(now);
    const rows: [string, string][] = [
      [words.zone, time("America/New_York")],
      [words.yours, time()],
    ];
    rows.forEach(([label, value], i) => {
      const y = 140 * u + i * 150 * u;
      g.fillStyle = ink.faint;
      g.font = `500 ${24 * u}px ${fonts.mono}`;
      g.fillText(label, 40 * u, y);
      g.fillStyle = ink.text;
      g.font = `600 ${88 * u}px ${fonts.mono}`;
      g.fillText(value, 40 * u, y + 90 * u);
    });
    /* Where the replay stands, as a bar along the foot. */
    const x0 = 40 * u;
    const x1 = W - 40 * u;
    const y = H - 60 * u;
    g.strokeStyle = "rgba(230,250,250,0.18)";
    g.lineWidth = 6 * u;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x0, y);
    g.lineTo(x1, y);
    g.stroke();
    const at = replay.newest ? replay.at / replay.newest : 1;
    g.strokeStyle = colors.dot;
    g.beginPath();
    g.moveTo(x0, y);
    g.lineTo(x0 + (x1 - x0) * at, y);
    g.stroke();
    g.lineCap = "butt";
    textures.clock.needsUpdate = true;
  }

  /** The left vertical screen: the names from his streams, top to bottom. */
  function drawNames() {
    const { g, canvas: c } = screens.names;
    const W = c.width;
    const { ink } = ground(g, W, c.height, "");
    const k = W / 540;
    words.names.slice(0, 7).forEach((name, i) => {
      const y = (150 + i * 112) * k;
      g.fillStyle = colors.dot;
      g.beginPath();
      g.arc(52 * k, y - 10 * k, 8 * k, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = ink.text;
      g.font = `500 ${36 * k}px ${fonts.sans}`;
      g.fillText(name, 80 * k, y);
      g.strokeStyle = ink.grid;
      g.lineWidth = 2 * k;
      g.beginPath();
      g.moveTo(80 * k, y + 34 * k);
      g.lineTo(W - 44 * k, y + 34 * k);
      g.stroke();
    });
    textures.names.needsUpdate = true;
  }

  /** NY time as hours from midnight. */
  const hours = (hhmm: string) => {
    const [h, m] = hhmm.split(":").map(Number);
    return h + (m || 0) / 60;
  };

  /** The right vertical screen: a day from midnight at the top to midnight at the foot, with his sessions on it. */
  function drawSessions() {
    const { g, canvas: c } = screens.sessions;
    const W = c.width;
    const H = c.height;
    const { ink } = ground(g, W, H, "");
    const k = W / 540;
    const y0 = 110 * k;
    const y1 = H - 60 * k;
    const at = (h: number) => y0 + ((y1 - y0) * h) / 24;
    g.fillStyle = ink.faint;
    g.font = `500 ${22 * k}px ${fonts.mono}`;
    g.fillText(words.zone, 40 * k, 70 * k);
    for (let h = 0; h <= 24; h += 3) {
      g.strokeStyle = ink.grid;
      g.lineWidth = 2 * k;
      g.beginPath();
      g.moveTo(110 * k, at(h));
      g.lineTo(W - 40 * k, at(h));
      g.stroke();
      if (h % 6 === 0 && h < 24) {
        g.fillStyle = ink.faint;
        g.fillText(String(h).padStart(2, "0"), 40 * k, at(h) + 8 * k);
      }
    }
    words.sessions.forEach((session) => {
      const a = at(hours(session.start));
      const b = at(hours(session.end));
      g.fillStyle = mix(colors.primary, colors.deep, 0.78).getStyle();
      g.strokeStyle = colors.dot;
      g.lineWidth = 3 * k;
      g.beginPath();
      g.roundRect(130 * k, a, W - 190 * k, Math.max(b - a, 18 * k), 10 * k);
      g.fill();
      g.stroke();
      g.fillStyle = ink.text;
      g.font = `500 ${30 * k}px ${fonts.mono}`;
      g.fillText(session.short, 150 * k, a + Math.max(b - a, 18 * k) / 2 + 10 * k);
    });
    textures.sessions.needsUpdate = true;
  }

  /** The laptop: the replay's controls, drawn as a platform shows them (the real ones are under the desk). */
  function drawLaptop() {
    const { g, canvas: c } = screens.laptop;
    const W = c.width;
    const H = c.height;
    const { ink } = ground(g, W, H, words.replay);
    const k = W / 800;
    const y = H * 0.48;
    const glyph = (x: number, kind: "back" | "play" | "pause" | "next") => {
      g.fillStyle = "rgba(230,250,250,0.1)";
      g.beginPath();
      g.arc(x, y, 46 * k, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = ink.text;
      g.beginPath();
      if (kind === "play") {
        g.moveTo(x - 14 * k, y - 20 * k);
        g.lineTo(x + 20 * k, y);
        g.lineTo(x - 14 * k, y + 20 * k);
      } else if (kind === "pause") {
        g.rect(x - 16 * k, y - 18 * k, 11 * k, 36 * k);
        g.rect(x + 5 * k, y - 18 * k, 11 * k, 36 * k);
      } else {
        const s = kind === "back" ? -1 : 1;
        g.moveTo(x - 14 * s * k, y - 18 * k);
        g.lineTo(x + 12 * s * k, y);
        g.lineTo(x - 14 * s * k, y + 18 * k);
        g.rect(kind === "back" ? x - 18 * k : x + 12 * k, y - 18 * k, 6 * k, 36 * k);
      }
      g.fill();
    };
    glyph(W * 0.26, "back");
    glyph(W * 0.5, replay.playing ? "pause" : "play");
    glyph(W * 0.74, "next");
    const x0 = 60 * k;
    const x1 = W - 60 * k;
    const by = H * 0.78;
    g.strokeStyle = "rgba(230,250,250,0.18)";
    g.lineWidth = 8 * k;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x0, by);
    g.lineTo(x1, by);
    g.stroke();
    const at = replay.newest ? replay.at / replay.newest : 1;
    g.strokeStyle = colors.dot;
    g.beginPath();
    g.moveTo(x0, by);
    g.lineTo(x0 + (x1 - x0) * at, by);
    g.stroke();
    g.fillStyle = colors.dot;
    g.beginPath();
    g.arc(x0 + (x1 - x0) * at, by, 14 * k, 0, Math.PI * 2);
    g.fill();
    g.lineCap = "butt";
    textures.laptop.needsUpdate = true;
  }

  function drawPhone() {
    const { g, canvas: c } = screens.phone;
    const ink = screenInk();
    g.fillStyle = ink.ground;
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = colors.dot;
    g.beginPath();
    g.arc(c.width / 2, 150, 22, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(230,250,250,0.3)";
    [0, 1, 2].forEach((k) => {
      g.beginPath();
      g.roundRect(48, 220 + k * 34, 104 - k * 22, 12, 6);
      g.fill();
    });
    textures.phone.needsUpdate = true;
  }

  function drawPage() {
    const { g, canvas: c } = screens.page;
    g.fillStyle = mix(colors.tint, colors.mid, 0.07).getStyle();
    g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = mix(colors.mid, colors.tint, 0.35).getStyle();
    g.globalAlpha = 0.55;
    g.lineWidth = 2;
    for (let y = 60; y < c.height - 20; y += 26) {
      g.beginPath();
      g.moveTo(18, y);
      g.lineTo(c.width - 18, y);
      g.stroke();
    }
    /* A few lines of writing, too small to read: no words are put in his notebook. */
    g.globalAlpha = 0.5;
    g.strokeStyle = mix(colors.deep, colors.mid, 0.3).getStyle();
    g.lineWidth = 2.2;
    const random = grainRandom(3);
    for (let row = 0; row < 7; row += 1) {
      let x = 26;
      const y = 82 + row * 26 - 6;
      const end = 60 + random() * 200;
      g.beginPath();
      g.moveTo(x, y);
      while (x < end) {
        x += 3 + random() * 5;
        g.lineTo(x, y - random() * 9);
      }
      g.stroke();
    }
    g.globalAlpha = 1;
    textures.page.needsUpdate = true;
  }

  function drawBrand() {
    const { g, canvas: c } = screens.brand;
    g.clearRect(0, 0, c.width, c.height);
    g.font = `600 34px ${fonts.sans}`;
    g.textBaseline = "middle";
    const spaced = words.brand.split("").join(" ");
    const width = g.measureText(spaced).width;
    const x = (c.width - width - 14) / 2;
    g.fillStyle = "rgba(230,250,250,0.55)";
    g.fillText(spaced, x, c.height / 2);
    g.fillStyle = colors.dot;
    g.beginPath();
    g.arc(x + width + 10, c.height / 2 + 8, 5, 0, Math.PI * 2);
    g.fill();
    textures.brand.needsUpdate = true;
  }

  const drawReplay = () => {
    drawChart();
    drawSlower();
    drawTape();
    drawClock();
    drawLaptop();
  };

  const redrawAll = () => {
    drawReplay();
    drawNames();
    drawSessions();
    drawPhone();
    drawPage();
    drawBrand();
  };

  /* ---- the room */

  const world = new Group();
  scene.add(world);
  const DESK_Y = 0.75;
  const TOP = DESK_Y + 0.0015;

  const floor = new Mesh(keep(new PlaneGeometry(8, 8)), M.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  world.add(floor);

  const backing = new Mesh(keep(new PlaneGeometry(8, 3.2)), M.backing);
  backing.position.set(0, 1.6, -0.655);
  world.add(backing);

  /* The slatted wall: his banner's vertical lines, made into wood. */
  const SLATS = 110;
  const slats = new InstancedMesh(keep(new BoxGeometry(0.032, 3.2, 0.022)), M.wall, SLATS);
  const matrix = new Matrix4();
  for (let i = 0; i < SLATS; i += 1) {
    matrix.makeTranslation((i - SLATS / 2) * 0.052, 1.6, -0.632);
    slats.setMatrixAt(i, matrix);
  }
  slats.instanceMatrix.needsUpdate = true;
  slats.receiveShadow = true;
  world.add(slats);

  /* The desk: a thick top on two legs, wide enough for six screens' worth of desk. */
  const deskTop = new Mesh(keep(new RoundedBoxGeometry(2.24, 0.036, 0.8, 4, 0.01)), M.desk);
  deskTop.position.set(0, DESK_Y - 0.018, 0);
  deskTop.receiveShadow = true;
  deskTop.castShadow = true;
  world.add(deskTop);
  for (const x of [-1.04, 1.04]) {
    const leg = new Mesh(keep(new BoxGeometry(0.06, DESK_Y - 0.04, 0.6)), M.housing);
    leg.position.set(x, (DESK_Y - 0.04) / 2, -0.05);
    world.add(leg);
  }

  /* The LED strip along the back edge, and the light it throws up the wall. */
  const strip = new Mesh(keep(new BoxGeometry(2.1, 0.008, 0.008)), M.strip);
  strip.position.set(0, DESK_Y - 0.03, -0.405);
  world.add(strip);
  const wash = new RectAreaLight(0xffffff, 1, 2.16, 0.12);
  wash.position.set(0, DESK_Y - 0.02, -0.4);
  wash.lookAt(0, DESK_Y + 0.34, -0.655);
  world.add(wash);

  const halo = new Mesh(keep(new PlaneGeometry(4.2, 1.3)), M.halo);
  halo.position.set(0, DESK_Y - 0.02 + 0.65, -0.618);
  halo.renderOrder = 2;
  world.add(halo);

  /* The desk mat: felt, a little lighter than the desk, with a soft edge. */
  const deskMat = new Mesh(keep(new RoundedBoxGeometry(1.12, 0.004, 0.43, 2, 0.002)), M.mat);
  deskMat.position.set(0.02, DESK_Y + 0.002, 0.17);
  deskMat.receiveShadow = true;
  world.add(deskMat);

  /** A soft shadow where an object meets the desk. */
  const contact = (x: number, z: number, w: number, d: number, opacity: number, turn = 0) => {
    const material = M.shadow.clone();
    material.opacity = opacity;
    keep(material);
    const mesh = new Mesh(keep(new PlaneGeometry(w, d)), material);
    mesh.rotation.set(-Math.PI / 2, 0, turn);
    mesh.position.set(x, TOP + 0.0035, z);
    mesh.renderOrder = 1;
    world.add(mesh);
    return mesh;
  };

  /* ---- the screens */

  interface Screen {
    group: InstanceType<typeof Group>;
    glass: InstanceType<typeof Mesh>;
    material: InstanceType<typeof MeshStandardMaterial>;
    base: number;
  }

  /** One monitor: a thin frame, a back, and its glass lit by a canvas. A chin carries his mark if asked. */
  function monitor(w: number, h: number, texture: InstanceType<typeof CanvasTexture>, chin = false): Screen {
    const group = new Group();
    const bezel = 0.006;
    const bottom = chin ? 0.018 : bezel;
    const frame = new Mesh(keep(new RoundedBoxGeometry(w + bezel * 2, h + bezel + bottom, 0.016, 3, 0.004)), M.housing);
    frame.position.y = -(bottom - bezel) / 2;
    frame.castShadow = true;
    group.add(frame);
    const backCover = new Mesh(keep(new RoundedBoxGeometry(w * 0.6, h * 0.58, 0.032, 3, 0.01)), M.housing);
    backCover.position.z = -0.02;
    backCover.castShadow = true;
    group.add(backCover);
    const material = keep(
      new MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: texture, emissiveIntensity: 1, roughness: 0.42, metalness: 0 }),
    );
    const glass = new Mesh(keep(new PlaneGeometry(w, h)), material);
    glass.position.z = 0.0082;
    group.add(glass);
    if (chin) {
      const mark = new Mesh(keep(new PlaneGeometry(0.1, 0.0125)), keep(new MeshBasicMaterial({ map: textures.brand, transparent: true, toneMapped: false })));
      mark.position.set(0, -h / 2 - bottom / 2 + 0.0005, 0.0084);
      group.add(mark);
    }
    return { group, glass, material, base: 1 };
  }

  /* The four in the middle: two by two, on one pole with two cross bars, the outer two turned in a little. */
  const QW = 0.48;
  const QH = 0.27;
  const ROW_LOW = DESK_Y + 0.31;
  const ROW_HIGH = ROW_LOW + QH + 0.022;
  const POLE_Z = -0.37;
  const quad = {
    chart: monitor(QW, QH, textures.chart),
    slower: monitor(QW, QH, textures.slower),
    tape: monitor(QW, QH, textures.tape, true),
    clock: monitor(QW, QH, textures.clock, true),
  };
  const place4 = (s: Screen, x: number, y: number, yaw: number) => {
    const z = -0.24 + Math.abs(x) * 0.18;
    s.group.position.set(x, y, z);
    s.group.rotation.y = yaw;
    world.add(s.group);
    world.add(rod(new Vector3(x * 0.9, y, -0.3), new Vector3(x * 0.9, y, z - 0.03), 0.009, M.metal));
  };
  place4(quad.chart, -0.248, ROW_HIGH, 0.14);
  place4(quad.slower, 0.248, ROW_HIGH, -0.14);
  place4(quad.tape, -0.248, ROW_LOW, 0.14);
  place4(quad.clock, 0.248, ROW_LOW, -0.14);
  quad.chart.base = 1.2;
  const POLE_TOP = ROW_HIGH + QH / 2 + 0.04;
  world.add(rod(new Vector3(0, DESK_Y, POLE_Z), new Vector3(0, POLE_TOP, POLE_Z), 0.02, M.metal));
  for (const y of [ROW_LOW, ROW_HIGH]) {
    world.add(rod(new Vector3(-0.42, y, -0.3), new Vector3(0.42, y, -0.3), 0.011, M.metal));
    world.add(rod(new Vector3(0, y, POLE_Z), new Vector3(0, y, -0.3), 0.012, M.metal));
  }
  const clampQ = new Mesh(keep(new RoundedBoxGeometry(0.07, 0.05, 0.08, 2, 0.008)), M.metal);
  clampQ.position.set(0, DESK_Y + 0.02, POLE_Z);
  world.add(clampQ);
  contact(0, POLE_Z, 0.16, 0.12, 0.6);

  /* The verticals, one at each end, each on a pole of its own, turned towards the seat. */
  const VW = 0.27;
  const VH = 0.48;
  const vertical = { names: monitor(VW, VH, textures.names), sessions: monitor(VW, VH, textures.sessions) };
  const VY = DESK_Y + 0.43;
  for (const [s, side] of [
    [vertical.names, -1],
    [vertical.sessions, 1],
  ] as const) {
    const at = new Vector3(side * 0.84, VY, -0.1);
    s.group.position.copy(at);
    s.group.rotation.y = -side * 0.62;
    world.add(s.group);
    const poleAt = new Vector3(side * 0.9, DESK_Y, -0.36);
    world.add(rod(poleAt, poleAt.clone().setY(VY), 0.015, M.metal));
    const back = new Vector3(0, 0, -0.04).applyAxisAngle(new Vector3(0, 1, 0), -side * 0.62).add(at);
    world.add(rod(poleAt.clone().setY(VY), back, 0.011, M.metal));
    const clampV = new Mesh(keep(new RoundedBoxGeometry(0.05, 0.04, 0.06, 2, 0.006)), M.metal);
    clampV.position.set(poleAt.x, DESK_Y + 0.02, poleAt.z);
    world.add(clampV);
    contact(poleAt.x, poleAt.z, 0.12, 0.1, 0.5);
  }

  /* The screens' light. Drawn lighter, their faces light nothing: the soft spot from the middle does that work alone. */
  const quadLight = new RectAreaLight(0xffffff, 1, 1.0, 0.58);
  quadLight.position.set(0, (ROW_LOW + ROW_HIGH) / 2, -0.2);
  quadLight.lookAt(0, (ROW_LOW + ROW_HIGH) / 2, 1);
  const sideLights = [-1, 1].map((side) => {
    const light = new RectAreaLight(0xffffff, 1, VW, VH);
    light.position.set(side * 0.84, VY, -0.09);
    light.lookAt(side * 0.84 - side * Math.sin(0.62), VY, -0.09 + Math.cos(0.62));
    return light;
  });
  if (full) world.add(quadLight, ...sideLights);

  /* The screens' light on the desk, as one soft spot from the middle, so objects cast shadows towards the chair. */
  const screenSpot = new SpotLight(0xffffff, 1, 3, 1.05, 1, 2);
  screenSpot.position.set(0, ROW_LOW, -0.17);
  screenSpot.target.position.set(0, DESK_Y, 0.45);
  screenSpot.castShadow = full;
  screenSpot.shadow.mapSize.set(1024, 1024);
  screenSpot.shadow.bias = -0.0004;
  screenSpot.shadow.normalBias = 0.01;
  screenSpot.shadow.radius = 8;
  world.add(screenSpot, screenSpot.target);

  /* His mark, on a small plate under the four screens. */
  const plate = new Mesh(keep(new PlaneGeometry(0.12, 0.015)), keep(new MeshBasicMaterial({ map: textures.brand, transparent: true, toneMapped: false })));
  plate.position.set(0, ROW_LOW - QH / 2 - 0.02, -0.2);
  world.add(plate);

  /* ---- the softbox on its stand, at the back left: the light that lights the seat (it goes off and on) */

  const lamp = new Group();
  const STAND = new Vector3(-1.08, 0, -0.56);
  const HEAD = new Vector3(-0.96, 1.5, -0.5);
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    lamp.add(rod(new Vector3(STAND.x + Math.cos(a) * 0.34, 0, STAND.z + Math.sin(a) * 0.34), new Vector3(STAND.x, 0.5, STAND.z), 0.009, M.metal));
  }
  lamp.add(rod(new Vector3(STAND.x, 0.45, STAND.z), new Vector3(STAND.x, HEAD.y - 0.06, STAND.z), 0.014, M.metal));
  lamp.add(rod(new Vector3(STAND.x, HEAD.y - 0.06, STAND.z), HEAD.clone(), 0.011, M.metal));
  const box = new Group();
  /* A square cloth box: narrow at the lamp head behind, wide at the lit face in front. Its front is +z. */
  const body = new Mesh(keep(new CylinderGeometry(0.3, 0.07, 0.28, 4, 1, true)), M.fabric);
  body.rotation.set(Math.PI / 2, Math.PI / 4, 0);
  body.castShadow = true;
  box.add(body);
  const face = new Mesh(keep(new PlaneGeometry(0.41, 0.41)), M.diffuser);
  face.position.z = 0.128;
  box.add(face);
  const head = new Mesh(keep(new CylinderGeometry(0.05, 0.05, 0.09, 20)), M.housing);
  head.rotation.x = Math.PI / 2;
  head.position.z = -0.17;
  box.add(head);
  box.position.copy(HEAD);
  /* Turned to the seat, and to one side of it, so the cloth box shows its depth from the chair. */
  box.lookAt(1.25, 0.85, 0.95);
  lamp.add(box);
  world.add(lamp);
  /* A light shines down its own -z: turned to the seat, then moved out to the cloth. */
  const keyLight = new RectAreaLight(0xffffff, 1, 0.4, 0.4);
  keyLight.position.copy(HEAD);
  keyLight.lookAt(1.25, 0.85, 0.95);
  keyLight.translateZ(-0.15);
  world.add(keyLight);
  const keySpot = new SpotLight(0xffffff, 1, 4.5, 0.8, 1, 2);
  keySpot.position.copy(HEAD);
  keySpot.target.position.set(0.1, DESK_Y, 0.35);
  keySpot.castShadow = full;
  keySpot.shadow.mapSize.set(1024, 1024);
  keySpot.shadow.bias = -0.0004;
  keySpot.shadow.normalBias = 0.01;
  keySpot.shadow.radius = 6;
  world.add(keySpot, keySpot.target);

  /* ---- the microphone, on a low arm from the back right: the arm swings, the head tilts */

  const boomBase = new Vector3(1.0, DESK_Y, -0.33);
  const boom = new Group();
  boom.position.copy(boomBase);
  world.add(boom);
  const boomTop = new Vector3(1.0, DESK_Y + 0.09, -0.33);
  const boomElbow = new Vector3(0.84, DESK_Y + 0.09, -0.02);
  const boomEnd = new Vector3(0.6, DESK_Y + 0.09, 0.06);
  const micAt = new Vector3(0.58, DESK_Y + 0.22, 0.09);
  adopt(boom, rod(boomBase, boomTop.clone().add(new Vector3(0, 0.012, 0)), 0.015, M.metal), boomBase);
  adopt(boom, rod(boomTop, boomElbow, 0.011, M.metal), boomBase);
  adopt(boom, rod(boomElbow, boomEnd, 0.011, M.metal), boomBase);
  for (const at of [boomTop, boomElbow, boomEnd]) {
    const joint = new Mesh(keep(new CylinderGeometry(0.017, 0.017, 0.03, 20)), M.housing);
    joint.position.copy(at);
    joint.castShadow = true;
    adopt(boom, joint, boomBase);
  }
  const boomClamp = new Mesh(keep(new RoundedBoxGeometry(0.06, 0.05, 0.07, 2, 0.008)), M.metal);
  boomClamp.position.set(boomBase.x, DESK_Y + 0.02, boomBase.z);
  world.add(boomClamp);
  contact(boomBase.x, boomBase.z, 0.14, 0.12, 0.55);
  const micGroup = new Group();
  const micBody = new Mesh(keep(new CylinderGeometry(0.0235, 0.0235, 0.14, 28)), M.housing);
  micBody.rotation.x = Math.PI / 2;
  micBody.position.z = -0.03;
  micGroup.add(micBody);
  const micBand = new Mesh(keep(new CylinderGeometry(0.0246, 0.0246, 0.01, 28)), M.metal);
  micBand.rotation.x = Math.PI / 2;
  micBand.position.z = 0.034;
  micGroup.add(micBand);
  const micFoam = new Mesh(keep(new CapsuleGeometry(0.033, 0.04, 10, 28)), M.foam);
  micFoam.rotation.x = Math.PI / 2;
  micFoam.position.z = 0.078;
  micGroup.add(micFoam);
  const micTail = new Mesh(keep(new CylinderGeometry(0.016, 0.0235, 0.018, 24)), M.metal);
  micTail.rotation.x = Math.PI / 2;
  micTail.position.z = -0.109;
  micGroup.add(micTail);
  const micRing = new Mesh(keep(new TorusGeometry(0.036, 0.0042, 10, 40)), M.metal);
  micRing.position.z = -0.04;
  micGroup.add(micRing);
  const micStem = new Mesh(keep(new CylinderGeometry(0.006, 0.006, 0.05, 12)), M.metal);
  micStem.position.set(0, -0.062, -0.04);
  micGroup.add(micStem);
  micGroup.traverse((o: Obj) => {
    o.castShadow = true;
  });
  micGroup.position.copy(micAt);
  micGroup.lookAt(0.02, 1.25, 0.95);
  micGroup.updateMatrixWorld(true);
  const stemFrom = micGroup.localToWorld(new Vector3(0, -0.085, -0.04));
  const cableCurve = new CatmullRomCurve3([
    micGroup.localToWorld(new Vector3(0, 0, -0.118)),
    micGroup.localToWorld(new Vector3(0, -0.05, -0.17)),
    boomEnd.clone().add(new Vector3(0.05, -0.012, -0.03)),
    boomElbow.clone().add(new Vector3(0.0, -0.016, -0.02)),
    boomTop.clone().add(new Vector3(0.02, -0.02, 0.03)),
    new Vector3(boomBase.x + 0.03, DESK_Y + 0.004, boomBase.z + 0.04),
  ]).getPoints(60).map((p: V3) => p.sub(boomBase));
  adopt(boom, micGroup, boomBase);
  const micRest = micGroup.quaternion.clone();
  adopt(boom, rod(stemFrom, boomEnd, 0.007, M.metal), boomBase);
  const cable = new Mesh(keep(new TubeGeometry(new CatmullRomCurve3(cableCurve), 80, 0.0028, 8, false)), M.rubber);
  cable.castShadow = true;
  boom.add(cable);

  /* ---- his webcam: a camera with a lens, on a small arm over the four screens, turned to the seat */

  const cam = new Group();
  const camBody = new Mesh(keep(new RoundedBoxGeometry(0.13, 0.078, 0.044, 3, 0.009)), M.rubber);
  camBody.position.y = 0.039;
  cam.add(camBody);
  const camTop = new Mesh(keep(new RoundedBoxGeometry(0.128, 0.014, 0.046, 2, 0.005)), M.metal);
  camTop.position.y = 0.074;
  cam.add(camTop);
  const hump = new Mesh(keep(new RoundedBoxGeometry(0.05, 0.03, 0.05, 2, 0.007)), M.metal);
  hump.position.set(-0.012, 0.088, -0.002);
  cam.add(hump);
  const grip = new Mesh(keep(new RoundedBoxGeometry(0.032, 0.074, 0.058, 3, 0.012)), M.rubber);
  grip.position.set(0.05, 0.038, 0.01);
  cam.add(grip);
  for (const [x, r] of [
    [0.042, 0.011],
    [-0.046, 0.009],
  ] as const) {
    const dial = new Mesh(keep(new CylinderGeometry(r, r, 0.012, 20)), M.metal);
    dial.position.set(x, 0.087, 0);
    cam.add(dial);
  }
  const tally = new Mesh(keep(new CylinderGeometry(0.006, 0.006, 0.006, 16)), M.accent);
  tally.position.set(0.054, 0.084, 0.022);
  cam.add(tally);
  const lensStack: [number, number, number, unknown][] = [
    [0.03, 0.012, 0.022 + 0.006, M.metal],
    [0.032, 0.03, 0.022 + 0.027, M.rubber],
    [0.031, 0.02, 0.022 + 0.052, M.housing],
    [0.033, 0.01, 0.022 + 0.067, M.metal],
  ];
  for (const [r, len, z, material] of lensStack) {
    const ring = new Mesh(keep(new CylinderGeometry(r, r, len, 32)), material);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(-0.004, 0.04, z);
    cam.add(ring);
  }
  const lensGlass = new Mesh(keep(new SphereGeometry(0.026, 32, 16, 0, Math.PI * 2, 0, Math.PI / 5)), M.glass);
  lensGlass.rotation.x = Math.PI / 2;
  lensGlass.position.set(-0.004, 0.04, 0.022 + 0.058);
  cam.add(lensGlass);
  cam.traverse((o: Obj) => {
    o.castShadow = true;
  });
  const CAM_AT = new Vector3(0, POLE_TOP + 0.07, -0.2);
  cam.position.copy(CAM_AT);
  cam.rotation.x = -0.14;
  world.add(cam);
  const camRest = cam.quaternion.clone();
  /* The small arm: from the top of the pole, up and forward to the camera's foot, with a joint between. */
  const armJoint = new Vector3(0, POLE_TOP + 0.05, -0.3);
  world.add(rod(new Vector3(0, POLE_TOP, POLE_Z), armJoint, 0.009, M.metal));
  world.add(rod(armJoint, CAM_AT.clone().add(new Vector3(0, 0.004, -0.004)), 0.009, M.metal));
  const ball = new Mesh(keep(new SphereGeometry(0.016, 20, 12)), M.metal);
  ball.position.copy(armJoint);
  world.add(ball);

  /* ---- the laptop, at the left of the mat, turned in: its lid opens and closes */

  const laptop = new Group();
  const LW = 0.31;
  const LD = 0.215;
  const lapBase = new Mesh(keep(new RoundedBoxGeometry(LW, 0.014, LD, 3, 0.004)), M.metal);
  lapBase.position.y = 0.007;
  lapBase.castShadow = true;
  laptop.add(lapBase);
  const lapKeys = new Mesh(keep(new PlaneGeometry(LW * 0.86, LD * 0.42)), M.keycap);
  lapKeys.rotation.x = -Math.PI / 2;
  lapKeys.position.set(0, 0.0142, -0.02);
  laptop.add(lapKeys);
  const lid = new Group();
  lid.position.set(0, 0.014, -LD / 2);
  const lidShell = new Mesh(keep(new RoundedBoxGeometry(LW, 0.008, LD - 0.01, 3, 0.003)), M.metal);
  lidShell.position.set(0, 0.004, LD / 2 - 0.005);
  lidShell.castShadow = true;
  lid.add(lidShell);
  const lapScreenMaterial = keep(
    new MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: textures.laptop, emissiveIntensity: 0.9, roughness: 0.14 }),
  );
  const lapScreen = new Mesh(keep(new PlaneGeometry(LW * 0.9, (LD - 0.02) * 0.86)), lapScreenMaterial);
  lapScreen.rotation.x = Math.PI / 2;
  lapScreen.position.set(0, -0.0002, LD / 2 - 0.005);
  lid.add(lapScreen);
  laptop.add(lid);
  laptop.position.set(-0.68, TOP, 0.24);
  laptop.rotation.y = 0.5;
  world.add(laptop);
  contact(-0.68, 0.24, 0.4, 0.3, 0.6, 0.5);

  /* ---- the notebook, open, with a pen across it */

  const notebook = new Group();
  const cover = new Mesh(keep(new RoundedBoxGeometry(0.31, 0.004, 0.215, 2, 0.0015)), M.cover);
  cover.position.y = 0.002;
  notebook.add(cover);
  const pageMaterial = keep(new MeshStandardMaterial({ roughness: 0.92, metalness: 0, map: textures.page }));
  for (const side of [-1, 1]) {
    const page = new Mesh(keep(new BoxGeometry(0.148, 0.006, 0.205)), [M.paper, M.paper, pageMaterial, M.paper, M.paper, M.paper]);
    page.position.set(side * 0.076, 0.0065, 0);
    page.rotation.z = side * -0.035;
    page.receiveShadow = true;
    page.castShadow = true;
    notebook.add(page);
  }
  const pen = new Mesh(keep(new CylinderGeometry(0.0045, 0.0045, 0.14, 16)), M.pen);
  pen.rotation.set(Math.PI / 2, 0, -0.9);
  pen.position.set(0.07, 0.014, 0.01);
  pen.castShadow = true;
  notebook.add(pen);
  notebook.position.set(-0.33, TOP, 0.31);
  notebook.rotation.y = 0.14;
  world.add(notebook);
  contact(-0.33, 0.31, 0.36, 0.26, 0.45, 0.14);

  /* ---- the keyboard (its keys go down) and the mouse (it slides on the mat) */

  const keyboard = new Group();
  const kbBase = new Mesh(keep(new RoundedBoxGeometry(0.34, 0.02, 0.118, 3, 0.006)), M.metal);
  kbBase.position.y = 0.01;
  kbBase.castShadow = true;
  keyboard.add(kbBase);
  const capGeometry = keep(new RoundedBoxGeometry(0.0165, 0.01, 0.0165, 2, 0.0035));
  const caps = new InstancedMesh(capGeometry, M.keycap, 15 * 5);
  const capRest: InstanceType<typeof Matrix4>[] = [];
  const capMatrix = new Matrix4();
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 15; col += 1) {
      if (row === 4 && col > 3 && col < 11) continue;
      capMatrix.makeTranslation(-0.1525 + col * 0.0218, 0.024 + row * 0.0012, 0.044 - row * 0.0215);
      caps.setMatrixAt(capRest.length, capMatrix);
      capRest.push(capMatrix.clone());
    }
  }
  caps.count = capRest.length;
  caps.instanceMatrix.needsUpdate = true;
  caps.castShadow = true;
  keyboard.add(caps);
  const space = new Mesh(keep(new RoundedBoxGeometry(0.148, 0.01, 0.0165, 2, 0.0035)), M.keycap);
  space.position.set(-0.1525 + 7 * 0.0218, 0.0288, 0.044 - 4 * 0.0215);
  keyboard.add(space);
  const escape = new Mesh(capGeometry, M.accent);
  escape.position.set(-0.1525, 0.0245, 0.044);
  keyboard.add(escape);
  keyboard.position.set(0.02, TOP + 0.003, 0.2);
  keyboard.rotation.set(-0.04, -0.03, 0);
  keyboard.scale.set(1, 1, -1);
  world.add(keyboard);
  contact(0.02, 0.2, 0.42, 0.18, 0.7, -0.03);
  /* Which keys are down, and until when. */
  const down = new Map<number, number>();

  const MOUSE_AT = new Vector3(0.3, TOP + 0.006, 0.23);
  const mouse = new Mesh(keep(new SphereGeometry(0.032, 32, 20)), M.keycap);
  mouse.scale.set(1, 0.55, 1.75);
  mouse.position.copy(MOUSE_AT);
  mouse.rotation.y = -0.12;
  mouse.castShadow = true;
  world.add(mouse);
  const mouseShadow = contact(MOUSE_AT.x, MOUSE_AT.z, 0.09, 0.14, 0.7, -0.12);

  const kbCable = new Mesh(
    keep(
      new TubeGeometry(
        new CatmullRomCurve3([
          new Vector3(0.02, TOP + 0.012, 0.135),
          new Vector3(-0.02, TOP + 0.004, 0.03),
          new Vector3(0.055, TOP + 0.004, -0.19),
          new Vector3(0.02, TOP + 0.004, -0.37),
        ]),
        48,
        0.0024,
        8,
        false,
      ),
    ),
    M.rubber,
  );
  kbCable.castShadow = true;
  world.add(kbCable);

  /* ---- a mug: nothing opens from it, a desk has one */

  const mug = new Group();
  const mugBody = new Mesh(keep(new CylinderGeometry(0.039, 0.035, 0.09, 40)), M.cup);
  mugBody.position.y = 0.045;
  mug.add(mugBody);
  const mugTop = new Mesh(keep(new CylinderGeometry(0.0345, 0.0345, 0.002, 40)), M.coffee);
  mugTop.position.y = 0.0895;
  mug.add(mugTop);
  const mugHandle = new Mesh(keep(new TorusGeometry(0.024, 0.0055, 10, 28, Math.PI)), M.cup);
  mugHandle.rotation.z = -Math.PI / 2;
  mugHandle.position.set(0.037, 0.046, 0);
  mug.add(mugHandle);
  mug.traverse((o: Obj) => {
    o.castShadow = true;
  });
  mug.position.set(0.82, TOP, 0.22);
  mug.rotation.y = -0.5;
  world.add(mug);
  contact(0.82, 0.22, 0.13, 0.13, 0.7);

  /* ---- the phone, face up, its screen lit with the cyan dot */

  const phone = new Group();
  const phoneBody = new Mesh(keep(new RoundedBoxGeometry(0.074, 0.008, 0.156, 3, 0.006)), M.housing);
  phoneBody.position.y = 0.004;
  phoneBody.castShadow = true;
  phone.add(phoneBody);
  const phoneScreenMaterial = keep(
    new MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: textures.phone, emissiveIntensity: 0.9, roughness: 0.12 }),
  );
  const phoneScreen = new Mesh(keep(new PlaneGeometry(0.068, 0.148)), phoneScreenMaterial);
  phoneScreen.rotation.x = -Math.PI / 2;
  phoneScreen.position.y = 0.0082;
  phone.add(phoneScreen);
  phone.position.set(0.56, TOP, 0.3);
  phone.rotation.y = -0.32;
  world.add(phone);
  contact(0.56, 0.3, 0.12, 0.2, 0.65, -0.32);

  /* ---- the chair: its arms, at the foot of the picture. Turning it turns the visitor with it. */

  const SEAT = new Vector3(0, 0, 1.15);
  const chair = new Group();
  chair.position.copy(SEAT);
  world.add(chair);
  for (const x of [-0.31, 0.31]) {
    const pad = new Mesh(keep(new RoundedBoxGeometry(0.088, 0.034, 0.27, 4, 0.015)), M.rubber);
    pad.position.set(x, DESK_Y - 0.055, 0.75 - SEAT.z);
    pad.rotation.y = x < 0 ? -0.07 : 0.07;
    pad.castShadow = true;
    pad.receiveShadow = true;
    chair.add(pad);
    const post = new Mesh(keep(new BoxGeometry(0.034, 0.42, 0.058)), M.housing);
    post.position.set(x + Math.sign(x) * 0.018, DESK_Y - 0.28, 0.8 - SEAT.z);
    chair.add(post);
  }

  /* ---- the lights */

  const hemi = new HemisphereLight(0xffffff, 0x000000, 1);
  world.add(hemi);
  const sun = new DirectionalLight(0xffffff, 1);
  sun.position.set(-2.4, 2.8, 1.6);
  sun.target.position.set(0, DESK_Y, 0);
  sun.castShadow = full;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -1.6;
  sun.shadow.camera.right = 1.6;
  sun.shadow.camera.top = 1.6;
  sun.shadow.camera.bottom = -1.6;
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 7;
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 5;
  world.add(sun, sun.target);

  /* The light that comes up over an object under the pointer. */
  const hoverLight = new PointLight(0xffffff, 0, 0.8, 2);
  world.add(hoverLight);
  const bounds = new Box3();

  /* ---- what can be pointed at: each object's own parts */

  const pick: Record<DeskKind, Obj | Obj[]> = {
    screen: [quad.chart.group, quad.slower.group, quad.tape.group, quad.clock.group],
    sessions: vertical.sessions.group,
    names: vertical.names.group,
    notebook,
    mic: micGroup,
    camera: cam,
    phone,
    chair,
    keyboard,
    mouse,
    laptop,
    lamp: face,
  };

  /* ---- colour */

  let level = { screen: 1, led: 1, key: 1, sun: 0 };

  function paint() {
    const night = colors.look === "night";
    const deep = colors.deep;
    const mid = colors.mid;
    const tint = colors.tint;
    scene.background = night ? mix(deep, "#000000", 0.55) : mix(tint, mid, 0.22);
    M.backing.color = night ? mix(deep, "#000000", 0.6) : mix(tint, mid, 0.42);
    M.wall.color = night ? mix(deep, mid, 0.16) : mix(tint, mid, 0.34);
    M.floor.color = night ? mix(deep, "#000000", 0.5) : mix(mid, deep, 0.72);
    M.desk.color = night ? mix(deep, mid, 0.1) : mix(deep, mid, 0.16);
    M.mat.color = night ? mix(deep, "#000000", 0.3) : mix(deep, "#000000", 0.12);
    M.cup.color = night ? mix(mid, deep, 0.45) : mix(mid, tint, 0.2);
    M.coffee.color = mix(deep, "#000000", 0.7);
    M.halo.color = new Color(colors.dot);
    M.metal.color = night ? mix(deep, mid, 0.35) : mix(tint, mid, 0.45);
    M.housing.color = night ? mix(deep, "#000000", 0.35) : mix(deep, mid, 0.12);
    M.keycap.color = night ? mix(deep, "#000000", 0.15) : mix(deep, mid, 0.18);
    M.rubber.color = mix(deep, "#000000", 0.55);
    M.foam.color = mix(deep, "#000000", 0.72);
    M.fabric.color = mix(deep, "#000000", 0.66);
    hoverLight.color = new Color(colors.dot);
    M.glass.color = mix(deep, "#000000", 0.6);
    if (full) M.glass.iridescenceThicknessRange = [180, 520];
    M.paper.color = mix(tint, mid, 0.06);
    M.cover.color = night ? mix(deep, mid, 0.22) : mix(deep, mid, 0.3);
    M.pen.color = new Color(colors.dot);
    M.accent.color = new Color(colors.dot);
    M.accent.emissive = new Color(colors.dot);
    M.accent.emissiveIntensity = night ? 0.35 : 0.05;
    M.diffuser.color = mix(tint, mid, 0.25);
    M.diffuser.emissive = mix(tint, "#ffffff", 0.25);
    M.strip.color = new Color(colors.dot).multiplyScalar(1.6);

    const screenLight = mix(tint, colors.primary, 0.3);
    quadLight.color = screenLight;
    for (const s of sideLights) s.color = screenLight;
    screenSpot.color = screenLight;
    wash.color = new Color(colors.dot);
    keyLight.color = mix(tint, "#ffffff", 0.7);
    keySpot.color = mix(tint, "#ffffff", 0.7);
    hemi.color = night ? mix(deep, mid, 0.5) : mix(tint, "#ffffff", 0.3);
    hemi.groundColor = night ? new Color("#000000") : mix(mid, deep, 0.4);
    sun.color = mix("#ffffff", tint, 0.35);
    level = night ? { screen: 1, led: 1, key: 1, sun: 0 } : { screen: 0.45, led: 0.3, key: 0.55, sun: 1 };
    scene.environmentIntensity = night ? 0.14 : 0.75;
    renderer.toneMappingExposure = night ? 1.05 : 0.95;
    redrawAll();
  }

  /* ---- the camera: where the seat is, for the shape of the view, and which way the chair is turned */

  let width = 1;
  let height = 1;
  const state = {
    progress: 0,
    shown: 0,
    pointer: { x: 0, y: 0 },
    eased: { x: 0, y: 0 },
    hover: null as DeskKind | null,
    lift: Object.fromEntries(Object.keys(pick).map((k) => [k, 0])) as Record<DeskKind, number>,
    /* The things that answer the visitor: each has where it is asked to be, and where it is on its way there. */
    mic: { swing: 0, tilt: 0 },
    micNow: { swing: 0, tilt: 0 },
    chair: 0,
    chairNow: 0,
    mouse: { x: 0, z: 0 },
    mouseNow: { x: 0, z: 0 },
    lid: 1,
    lidNow: 1,
    lamp: 1,
    lampNow: 1,
  };

  const turnAbout = new Vector3(0, 1, 0);
  const target = new Vector3();
  function place() {
    const aspect = width / height;
    const t = smooth(0.8, 1.5, aspect); /* 0 on a phone, 1 on a wide screen */
    const pull = 1 - state.shown; /* the chair, pulled back before it is pulled up */
    const between = (narrow: number, wide: number) => narrow + (wide - narrow) * t;
    /* A wide screen looks across the desk; a phone's tall view looks down on it from a little higher and further back. */
    camera.position.set(
      state.eased.x * 0.06,
      between(1.8, 1.44) - state.eased.y * 0.03 + pull * 0.07,
      between(1.74, 1.52) + pull * 0.5,
    );
    target.set(0, between(0.98, 1.02), between(-0.1, -0.2));
    /* The chair turns about its own post, and the visitor turns with it. */
    const turn = state.chairNow * 0.42;
    camera.position.sub(SEAT).applyAxisAngle(turnAbout, turn).add(SEAT);
    target.sub(SEAT).applyAxisAngle(turnAbout, turn).add(SEAT);
    chair.rotation.y = turn;
    camera.fov = between(62, 47);
    camera.aspect = aspect;
    camera.lookAt(target);
    camera.updateProjectionMatrix();
  }

  /* ---- what moves when the visitor moves it */

  const qTilt = new Quaternion();
  const qGaze = new Quaternion();
  const gazeAxis = new Vector3();
  function pose() {
    boom.rotation.y = state.micNow.swing * 0.55;
    micGroup.quaternion.copy(micRest).multiply(qTilt.setFromAxisAngle(gazeAxis.set(1, 0, 0), state.micNow.tilt * 0.5));
    mouse.position.set(MOUSE_AT.x + state.mouseNow.x * 0.13, MOUSE_AT.y, MOUSE_AT.z + state.mouseNow.z * 0.07);
    mouseShadow.position.set(mouse.position.x, TOP + 0.0035, mouse.position.z);
    lid.rotation.x = -1.92 * state.lidNow;
    /* His webcam turns a little towards the pointer while it is over the desk. */
    cam.quaternion.copy(camRest).multiply(qGaze.setFromAxisAngle(gazeAxis.set(0, 1, 0), state.eased.x * 0.28));
    cam.rotateX(-state.eased.y * 0.12);
    const now = performance.now();
    let changed = false;
    for (const [which, until] of down) {
      const m = capRest[which].clone();
      if (now < until) m.multiply(new Matrix4().makeTranslation(0, -0.0045, 0));
      else down.delete(which);
      caps.setMatrixAt(which, m);
      changed = true;
    }
    if (changed) caps.instanceMatrix.needsUpdate = true;
    return changed;
  }

  /* ---- light, as the desk comes into view: the screens wake, then the strip, then the softbox */

  function light() {
    const on = state.shown;
    const screens = smooth(0.05, 0.6, on);
    const led = smooth(0.3, 0.85, on);
    const key = smooth(0.5, 1, on) * state.lampNow;
    const lifts: Record<string, number> = {
      chart: state.lift.screen,
      slower: state.lift.screen,
      tape: state.lift.screen,
      clock: state.lift.screen,
      names: state.lift.names,
      sessions: state.lift.sessions,
    };
    const named = { chart: quad.chart, slower: quad.slower, tape: quad.tape, clock: quad.clock, names: vertical.names, sessions: vertical.sessions };
    for (const [name, s] of Object.entries(named)) {
      s.material.emissiveIntensity = (0.04 + screens * 0.96) * s.base * (1 + lifts[name] * 0.22) * (colors.look === "night" ? 1 : 0.9);
    }
    quadLight.intensity = screens * 6 * level.screen;
    for (const s of sideLights) s.intensity = screens * 3.2 * level.screen;
    lapScreenMaterial.emissiveIntensity = (0.05 + screens * 0.85) * (1 + state.lift.laptop * 0.3) * smooth(0.15, 0.6, state.lidNow);
    phoneScreenMaterial.emissiveIntensity = 0.05 + screens * 0.85 * (1 + state.lift.phone * 0.4);
    screenSpot.intensity = screens * (full ? 2.4 : 3.2) * level.screen;
    wash.intensity = led * 30 * level.led;
    M.halo.opacity = led * (colors.look === "night" ? 0.5 : 0.1);
    M.strip.color = new Color(colors.dot).multiplyScalar(0.2 + led * 1.6);
    keyLight.intensity = key * 8 * level.key;
    keySpot.intensity = key * 3.2 * level.key;
    M.diffuser.emissiveIntensity = 0.02 + key * (colors.look === "night" ? 0.42 : 0.3);
    hemi.intensity = colors.look === "night" ? 0.5 : 0.95;
    sun.intensity = level.sun * 2.3;
    /* Under the pointer, a small light in his cyan comes up over the object. */
    let most: DeskKind | null = null;
    for (const kind of ["notebook", "mic", "camera", "phone", "keyboard", "mouse", "laptop"] as DeskKind[]) {
      if (state.lift[kind] > 0.002 && (!most || state.lift[kind] > state.lift[most])) most = kind;
    }
    if (most) {
      boxOf(most);
      bounds.getCenter(hoverLight.position);
      hoverLight.position.y = bounds.max.y + 0.1;
      hoverLight.position.z += 0.08;
      hoverLight.intensity = state.lift[most] * 0.09;
    } else hoverLight.intensity = 0;
  }

  function boxOf(kind: DeskKind) {
    const parts = pick[kind];
    bounds.makeEmpty();
    for (const part of Array.isArray(parts) ? parts : [parts]) bounds.expandByObject(part);
    return bounds;
  }

  /* ---- where each object is on the screen */

  const corner = new Vector3();
  let lastRects = "";
  function measure() {
    const rects = {} as Record<DeskKind, DeskRect>;
    for (const kind of Object.keys(pick) as DeskKind[]) {
      boxOf(kind);
      let x0 = Infinity;
      let y0 = Infinity;
      let x1 = -Infinity;
      let y1 = -Infinity;
      for (let i = 0; i < 8; i += 1) {
        corner.set(i & 1 ? bounds.max.x : bounds.min.x, i & 2 ? bounds.max.y : bounds.min.y, i & 4 ? bounds.max.z : bounds.min.z).project(camera);
        const x = ((corner.x + 1) / 2) * width;
        const y = ((1 - corner.y) / 2) * height;
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        x1 = Math.max(x1, x);
        y1 = Math.max(y1, y);
      }
      rects[kind] = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    }
    const key = JSON.stringify(rects, (_, v) => (typeof v === "number" ? Math.round(v) : v));
    if (key !== lastRects) {
      lastRects = key;
      options.onRects(rects);
    }
  }

  /* ---- how many pixels it draws: never more than its budget, and fewer, a step at a time, while frames are slow */

  const BUDGET = full ? 3_600_000 : 1_400_000;
  const STEPS = full ? [1, 0.82, 0.68, 0.56] : [1, 0.8, 0.64];
  let dpr = 1;

  function applySize() {
    const most = Math.min(dpr, full ? 2 : 1.25);
    const fit = Math.sqrt(BUDGET / (width * height));
    renderer.setPixelRatio(Math.max(0.5, Math.min(most, fit) * STEPS[watch.step]));
    renderer.setSize(width, height, false);
    dirty = true;
  }

  /*
   * The frame watch. It reads the time between frames while the desk is moving, and leaves out what is not the
   * desk's doing: the first frames after it starts, changes size or comes back into view (the browser is still
   * preparing), and any gap of more than a quarter of a second (a pause, a hitch, a switch of tab). Every 45 frames
   * it looks at the middle value. Slow (under 25 frames a second): one step fewer pixels. Quick three times running:
   * one step more. Still slow at the last step, twice: it says so, once, and goes on drawing.
   */
  const watch = { samples: [] as number[], skip: 30, step: 0, strikes: 0, quick: 0, said: false };

  function noteGap(gap: number) {
    if (watch.skip > 0) {
      watch.skip -= 1;
      return;
    }
    if (gap > 250) return;
    watch.samples.push(gap);
    if (watch.samples.length < 45) return;
    const middle = [...watch.samples].sort((a, b) => a - b)[22];
    watch.samples.length = 0;
    if (middle > 40) {
      watch.quick = 0;
      if (watch.step < STEPS.length - 1) {
        watch.step += 1;
        watch.skip = 20;
        applySize();
        return;
      }
      watch.strikes += 1;
      if (watch.strikes >= 2 && !watch.said) {
        watch.said = true;
        options.onSlow();
      }
      return;
    }
    watch.strikes = 0;
    if (middle < 22 && watch.step > 0) {
      watch.quick += 1;
      if (watch.quick >= 3) {
        watch.quick = 0;
        watch.step -= 1;
        watch.skip = 20;
        applySize();
      }
    } else watch.quick = 0;
  }

  /* ---- the loop: it runs only while something is still settling, and only while the desk is in view */

  let raf = 0;
  let visible = true;
  let last = 0;
  let dirty = true;
  let ready = false;
  let failed = false;

  function settle(dt: number) {
    const k = 1 - Math.exp(-dt * 5);
    const quick = 1 - Math.exp(-dt * 12);
    let moving = false;
    const approach = (from: number, to: number, rate = k) => {
      const next = from + (to - from) * rate;
      if (Math.abs(to - next) > 0.0008) moving = true;
      return Math.abs(to - next) > 0.0008 ? next : to;
    };
    state.shown = approach(state.shown, state.progress);
    state.eased.x = approach(state.eased.x, state.pointer.x);
    state.eased.y = approach(state.eased.y, state.pointer.y);
    for (const kind of Object.keys(state.lift) as DeskKind[]) {
      state.lift[kind] = approach(state.lift[kind], state.hover === kind ? 1 : 0);
    }
    state.micNow.swing = approach(state.micNow.swing, state.mic.swing, quick);
    state.micNow.tilt = approach(state.micNow.tilt, state.mic.tilt, quick);
    state.chairNow = approach(state.chairNow, state.chair, quick * 0.7);
    state.mouseNow.x = approach(state.mouseNow.x, state.mouse.x, quick);
    state.mouseNow.z = approach(state.mouseNow.z, state.mouse.z, quick);
    state.lidNow = approach(state.lidNow, state.lid, k * 1.2);
    state.lampNow = approach(state.lampNow, state.lamp, k * 1.6);
    return moving;
  }

  function frame(now: number) {
    raf = 0;
    if (failed) return;
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 1 / 60;
    if (last && ready) noteGap(now - last);
    last = now;
    const moving = settle(dt);
    const pressed = pose();
    if (moving || pressed || dirty) {
      place();
      light();
      renderer.render(scene, camera);
      measure();
      dirty = false;
      if (!ready) {
        ready = true;
        options.onReady();
      }
    }
    if (visible && (moving || down.size > 0)) raf = requestAnimationFrame(frame);
    else last = 0;
  }

  function kick() {
    if (!raf && visible && !failed) raf = requestAnimationFrame(frame);
  }

  /* The clocks move on with the minute, while the desk is in view. */
  const ticker = window.setInterval(() => {
    if (!visible || state.shown < 0.5) return;
    drawClock();
    dirty = true;
    kick();
  }, 20000);

  /* The browser took the context away: stop here, and let useDeskGL.ts build the desk again on a fresh canvas. */
  const onLost = (event: Event) => {
    event.preventDefault();
    if (failed) return;
    failed = true;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    options.onLost();
  };
  canvas.addEventListener("webglcontextlost", onLost);

  paint();

  /* The replay's screens are redrawn at most once a frame, however fast the visitor scrubs. */
  let replayQueued = 0;
  const flushReplay = () => {
    replayQueued = 0;
    drawReplay();
    dirty = true;
    kick();
  };

  return {
    resize(w, h, ratio) {
      width = Math.max(1, w);
      height = Math.max(1, h);
      dpr = ratio;
      watch.skip = 20;
      applySize();
      kick();
    },
    setProgress(p) {
      state.progress = clamp(p);
      kick();
    },
    setPointer(x, y = 0) {
      state.pointer = x === null ? { x: 0, y: 0 } : { x: clamp(x, -1, 1), y: clamp(y, -1, 1) };
      kick();
    },
    setHover(kind) {
      state.hover = kind;
      kick();
    },
    setColors(next) {
      colors = next;
      paint();
      dirty = true;
      kick();
    },
    setVisible(next) {
      if (next && !visible) watch.skip = 20;
      visible = next;
      if (next) {
        dirty = true;
        kick();
      }
    },
    setReplay(view) {
      replay = view;
      if (!replayQueued) replayQueued = requestAnimationFrame(flushReplay);
    },
    setMic(swing, tilt) {
      state.mic = { swing: clamp(swing, -1, 1), tilt: clamp(tilt, -1, 1) };
      kick();
    },
    setChair(turn) {
      state.chair = clamp(turn, -1, 1);
      kick();
    },
    pressKey(which) {
      const i = ((which % capRest.length) + capRest.length) % capRest.length;
      down.set(i, performance.now() + 140);
      kick();
    },
    setMouse(x, z) {
      state.mouse = { x: clamp(x, -1, 1), z: clamp(z, -1, 1) };
      kick();
    },
    setLid(open) {
      state.lid = open ? 1 : 0;
      kick();
    },
    setLamp(on) {
      state.lamp = on ? 1 : 0;
      kick();
    },
    dispose() {
      failed = true;
      if (raf) cancelAnimationFrame(raf);
      if (replayQueued) cancelAnimationFrame(replayQueued);
      window.clearInterval(ticker);
      canvas.removeEventListener("webglcontextlost", onLost);
      scene.traverse((o: InstanceType<typeof Mesh>) => {
        if (o.geometry) o.geometry.dispose();
      });
      for (const thing of disposables) thing.dispose();
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
      /* Give the context back at once, rather than when the page is tidied up: a page may only hold a few. */
      renderer.forceContextLoss();
    },
  };
}
