/*
 * The desk at the end of the trading page, modelled for this page with three.js
 * and lit the way a streamer's desk is lit at night: the screens are the main
 * light, an LED strip behind the desk washes the slatted wall in his cyan, and a
 * key light on a pole lights the seat. In the morning look the same desk stands
 * in daylight from a window on the left.
 *
 * Nothing here is a picture or a model from anywhere else: every object is built
 * from boxes, cylinders and spheres in this file, and every texture (the felt of
 * the desk mat, the grain of the slats, the screens, the notebook's ruled lines)
 * is drawn on a canvas here. The candles on the screens are made up by the page
 * (lib/candles.ts), as everywhere else on the site.
 *
 * Chair.tsx loads this file only when the desk comes near, and only where the
 * device can draw it: never for less motion, a data saver or no WebGL. It reports
 * where each object is on the screen (rects), so the real buttons and links laid
 * over the picture sit on the objects.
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
import { candleSeries, layout } from "@/lib/candles";

export type DeskKind = "screen" | "sessions" | "names" | "notebook" | "mic" | "camera" | "phone";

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

export interface DeskOptions {
  canvas: HTMLCanvasElement;
  level: DeskLevel;
  colors: DeskColors;
  /** His mark on the main screen's frame, the main screen's "Made up" tag, the name of his time zone, the sessions and the names. */
  words: {
    brand: string;
    madeUp: string;
    zone: string;
    sessions: { short: string; start: string; end: string }[];
    names: string[];
  };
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
  dispose: () => void;
}

/* ---------------------------------------------------------------- small helpers */

/* The package comes without types (three.d.ts): these stand for its own kinds of thing. */
type V3 = InstanceType<typeof Vector3>;

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: string, b: string, t: number) => new Color(a).lerp(new Color(b), t);

/** A canvas of the given size, and its 2D context. */
function sheet(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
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

/** A rod from one point to another, as a cylinder. */
function rod(from: V3, to: V3, radius: number, material: unknown, segments = 16) {
  const length = from.distanceTo(to);
  const mesh = new Mesh(new CylinderGeometry(radius, radius, length, segments), material);
  mesh.position.copy(from).add(to).multiplyScalar(0.5);
  mesh.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), to.clone().sub(from).normalize()));
  mesh.castShadow = true;
  return mesh;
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
    grille: keep(new MeshStandardMaterial({ roughness: 0.42, metalness: 0.9, bumpMap: felt, bumpScale: 1.2 })),
    glass: keep(
      new MeshPhysicalMaterial({ roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, iridescence: 0.8, iridescenceIOR: 1.6 }),
    ),
    paper: keep(new MeshStandardMaterial({ roughness: 0.92, metalness: 0 })),
    cover: keep(new MeshStandardMaterial({ roughness: 0.7, metalness: 0 })),
    pen: keep(new MeshStandardMaterial({ roughness: 0.25, metalness: 0.7 })),
    diffuser: keep(new MeshStandardMaterial({ roughness: 1, metalness: 0, emissiveIntensity: 1 })),
    strip: keep(new MeshBasicMaterial({ toneMapped: false })),
    halo: keep(new MeshBasicMaterial({ map: glow, transparent: true, blending: AdditiveBlending, depthWrite: false })),
    cup: keep(new MeshStandardMaterial({ roughness: 0.28, metalness: 0 })),
    coffee: keep(new MeshStandardMaterial({ roughness: 0.12, metalness: 0 })),
    shadow: keep(new MeshBasicMaterial({ color: 0x000000, transparent: true, depthWrite: false, alphaMap: blob })),
  };

  /* ---- the screens: canvases, redrawn when the colours change and as the made-up chart moves on */

  const screens = {
    main: sheet(1280, 720),
    left: sheet(960, 540),
    side: sheet(540, 960),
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

  const SERIES = candleSeries(23, 120);
  let tick = 0;

  const screenInk = () => ({
    ground: mix(colors.deep, "#000000", 0.42).getStyle(),
    ground2: mix(colors.deep, "#000000", 0.2).getStyle(),
    grid: "rgba(230,250,250,0.07)",
    text: "rgba(230,250,250,0.82)",
    faint: "rgba(230,250,250,0.42)",
    dot: colors.dot,
    mid: colors.mid,
    down: mix(colors.tint, colors.mid, 0.38).getStyle(),
  });

  function drawMain() {
    const { g, canvas: c } = screens.main;
    const ink = screenInk();
    const W = c.width;
    const H = c.height;
    const back = g.createLinearGradient(0, 0, 0, H);
    back.addColorStop(0, ink.ground2);
    back.addColorStop(1, ink.ground);
    g.fillStyle = back;
    g.fillRect(0, 0, W, H);
    /* A thin bar along the top, as a platform has. */
    g.fillStyle = "rgba(230,250,250,0.05)";
    g.fillRect(0, 0, W, 56);
    /* Three blank tabs and his mark: no market is named, since the candles are made up. */
    g.fillStyle = "rgba(230,250,250,0.09)";
    [0, 1, 2].forEach((k) => {
      g.beginPath();
      g.roundRect(28 + k * 132, 16, 116, 26, 8);
      g.fill();
    });
    g.fillStyle = ink.dot;
    g.fillRect(28, 40, 116, 3);
    g.fillStyle = ink.faint;
    g.font = `500 22px ${fonts.mono}`;
    g.textAlign = "right";
    g.fillText(words.brand, W - 28, 36);
    g.textAlign = "left";
    /* The chart. */
    const box = { x: 40, y: 96, w: W - 150, h: H - 150 };
    g.strokeStyle = ink.grid;
    g.lineWidth = 2;
    for (let k = 0; k <= 5; k += 1) {
      const y = box.y + (box.h * k) / 5;
      g.beginPath();
      g.moveTo(box.x, y);
      g.lineTo(W - 40, y);
      g.stroke();
    }
    for (let k = 0; k <= 8; k += 1) {
      const x = box.x + (box.w * k) / 8;
      g.beginPath();
      g.moveTo(x, box.y);
      g.lineTo(x, box.y + box.h);
      g.stroke();
    }
    const visible = SERIES.slice(tick % 60, (tick % 60) + 56);
    const drawn = layout(visible, box.w, box.h);
    g.save();
    g.translate(box.x, box.y);
    g.strokeStyle = ink.mid;
    g.lineWidth = 3;
    g.stroke(new Path2D(drawn.line));
    for (const candle of drawn.candles) {
      const w = drawn.step * 0.62;
      if (candle.up) {
        g.strokeStyle = ink.dot;
        g.fillStyle = ink.dot;
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(candle.x, candle.wickTop);
        g.lineTo(candle.x, candle.wickBottom);
        g.stroke();
        g.fillRect(candle.x - w / 2, candle.bodyTop, w, Math.max(candle.bodyHeight, 2));
      } else {
        g.strokeStyle = ink.down;
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(candle.x, candle.wickTop);
        g.lineTo(candle.x, candle.bodyTop);
        g.moveTo(candle.x, candle.bodyTop + candle.bodyHeight);
        g.lineTo(candle.x, candle.wickBottom);
        g.stroke();
        g.strokeRect(candle.x - w / 2, candle.bodyTop, w, Math.max(candle.bodyHeight, 2));
      }
    }
    /* The last candle's level, as a dashed line to the right edge. */
    const last = drawn.candles[drawn.candles.length - 1];
    if (last) {
      const y = last.up ? last.bodyTop : last.bodyTop + last.bodyHeight;
      g.setLineDash([8, 8]);
      g.strokeStyle = ink.dot;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(last.x + 10, y);
      g.lineTo(W - 40 - box.x, y);
      g.stroke();
      g.setLineDash([]);
      g.fillStyle = ink.dot;
      g.fillRect(W - 40 - box.x - 4, y - 14, 70, 28);
    }
    g.restore();
    /* The tag that says the candles are made up. */
    g.font = `500 28px ${fonts.mono}`;
    const tagW = g.measureText(words.madeUp).width + 44;
    g.fillStyle = mix(colors.dot, colors.deep, 0.82).getStyle();
    g.strokeStyle = colors.dot;
    g.lineWidth = 2;
    g.beginPath();
    g.roundRect(box.x + 12, box.y + 14, tagW, 46, 23);
    g.fill();
    g.stroke();
    g.fillStyle = "rgba(230,250,250,0.95)";
    g.fillText(words.madeUp, box.x + 34, box.y + 47);
    textures.main.needsUpdate = true;
  }

  /** NY time as hours from midnight. */
  const hours = (hhmm: string) => {
    const [h, m] = hhmm.split(":").map(Number);
    return h + (m || 0) / 60;
  };

  function drawLeft() {
    const { g, canvas: c } = screens.left;
    const ink = screenInk();
    const W = c.width;
    const H = c.height;
    g.fillStyle = ink.ground;
    g.fillRect(0, 0, W, H);
    const x0 = 60;
    const x1 = W - 60;
    const y0 = 120;
    const y1 = H - 110;
    const at = (h: number) => x0 + ((x1 - x0) * h) / 24;
    g.strokeStyle = ink.grid;
    g.lineWidth = 2;
    for (let h = 0; h <= 24; h += 3) {
      g.beginPath();
      g.moveTo(at(h), y0);
      g.lineTo(at(h), y1);
      g.stroke();
    }
    g.fillStyle = ink.faint;
    g.font = `500 22px ${fonts.mono}`;
    for (const h of [0, 6, 12, 18]) g.fillText(String(h).padStart(2, "0"), at(h) + 6, y1 + 36);
    words.sessions.forEach((session, i) => {
      const a = at(hours(session.start));
      const b = at(hours(session.end));
      const top = y0 + 60 + i * 120;
      g.fillStyle = mix(colors.primary, colors.deep, 0.78).getStyle();
      g.strokeStyle = colors.dot;
      g.lineWidth = 3;
      g.beginPath();
      g.roundRect(a, top, Math.max(b - a, 18), 84, 10);
      g.fill();
      g.stroke();
      g.fillStyle = ink.text;
      g.font = `500 30px ${fonts.mono}`;
      g.fillText(session.short, a, top - 18);
    });
    g.fillStyle = ink.faint;
    g.font = `500 22px ${fonts.mono}`;
    g.fillText(words.zone, x0, 70);
    textures.left.needsUpdate = true;
  }

  function drawSide() {
    const { g, canvas: c } = screens.side;
    const ink = screenInk();
    g.fillStyle = ink.ground;
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "rgba(230,250,250,0.05)";
    g.fillRect(0, 0, c.width, 70);
    words.names.slice(0, 7).forEach((name, i) => {
      const y = 150 + i * 112;
      g.fillStyle = colors.dot;
      g.beginPath();
      g.arc(52, y - 10, 8, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = ink.text;
      g.font = `500 36px ${fonts.sans}`;
      g.fillText(name, 80, y);
      g.strokeStyle = ink.grid;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(80, y + 34);
      g.lineTo(c.width - 44, y + 34);
      g.stroke();
    });
    textures.side.needsUpdate = true;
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
    const spaced = words.brand.split("").join(" ");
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

  const redrawAll = () => {
    drawMain();
    drawLeft();
    drawSide();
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
  const SLATS = 96;
  const slats = new InstancedMesh(keep(new BoxGeometry(0.032, 3.2, 0.022)), M.wall, SLATS);
  const matrix = new Matrix4();
  for (let i = 0; i < SLATS; i += 1) {
    matrix.makeTranslation((i - SLATS / 2) * 0.052, 1.6, -0.632);
    slats.setMatrixAt(i, matrix);
  }
  slats.instanceMatrix.needsUpdate = true;
  slats.receiveShadow = true;
  world.add(slats);

  /* The desk: a thick top on two legs. */
  const deskTop = new Mesh(keep(new RoundedBoxGeometry(1.84, 0.036, 0.8, 4, 0.01)), M.desk);
  deskTop.position.set(0, DESK_Y - 0.018, 0);
  deskTop.receiveShadow = true;
  deskTop.castShadow = true;
  world.add(deskTop);
  for (const x of [-0.84, 0.84]) {
    const leg = new Mesh(keep(new BoxGeometry(0.06, DESK_Y - 0.04, 0.6)), M.housing);
    leg.position.set(x, (DESK_Y - 0.04) / 2, -0.05);
    world.add(leg);
  }

  /* The LED strip along the back edge, and the light it throws up the wall. */
  const strip = new Mesh(keep(new BoxGeometry(1.7, 0.008, 0.008)), M.strip);
  strip.position.set(0, DESK_Y - 0.03, -0.405);
  world.add(strip);
  const wash = new RectAreaLight(0xffffff, 1, 1.76, 0.12);
  wash.position.set(0, DESK_Y - 0.02, -0.4);
  wash.lookAt(0, DESK_Y + 0.34, -0.655);
  world.add(wash);

  const halo = new Mesh(keep(new PlaneGeometry(3.4, 1.15)), M.halo);
  halo.position.set(0, DESK_Y - 0.02 + 0.575, -0.618);
  halo.renderOrder = 2;
  world.add(halo);

  /* The desk mat: felt, a little lighter than the desk, with a soft edge. */
  const deskMat = new Mesh(keep(new RoundedBoxGeometry(1.02, 0.004, 0.43, 2, 0.002)), M.mat);
  deskMat.position.set(-0.02, DESK_Y + 0.002, 0.17);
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

  /* ---- the monitors, on one pole with three arms */

  const pole = rod(new Vector3(0, DESK_Y, -0.37), new Vector3(0, DESK_Y + 0.56, -0.37), 0.019, M.metal);
  world.add(pole);
  const clamp1 = new Mesh(keep(new RoundedBoxGeometry(0.07, 0.05, 0.08, 2, 0.008)), M.metal);
  clamp1.position.set(0, DESK_Y + 0.02, -0.37);
  world.add(clamp1);
  contact(0, -0.37, 0.16, 0.12, 0.6);

  interface Screen {
    group: InstanceType<typeof Group>;
    glass: InstanceType<typeof Mesh>;
    material: InstanceType<typeof MeshStandardMaterial>;
    light: InstanceType<typeof RectAreaLight>;
    base: number;
  }

  function monitor(w: number, h: number, texture: InstanceType<typeof CanvasTexture>, chin: boolean): Screen {
    const group = new Group();
    const bezel = 0.007;
    const bottom = chin ? 0.02 : bezel;
    const frame = new Mesh(keep(new RoundedBoxGeometry(w + bezel * 2, h + bezel + bottom, 0.018, 3, 0.004)), M.housing);
    frame.position.y = -(bottom - bezel) / 2;
    frame.castShadow = true;
    group.add(frame);
    const backCover = new Mesh(keep(new RoundedBoxGeometry(w * 0.62, h * 0.6, 0.036, 3, 0.012)), M.housing);
    backCover.position.z = -0.022;
    backCover.castShadow = true;
    group.add(backCover);
    const material = keep(
      new MeshStandardMaterial({
        color: 0x000000,
        emissive: 0xffffff,
        emissiveMap: texture,
        emissiveIntensity: 1,
        roughness: 0.16,
        metalness: 0,
      }),
    );
    const glass = new Mesh(keep(new PlaneGeometry(w, h)), material);
    glass.position.z = 0.0092;
    group.add(glass);
    if (chin) {
      const mark = new Mesh(
        keep(new PlaneGeometry(0.1, 0.0125)),
        keep(new MeshBasicMaterial({ map: textures.brand, transparent: true, toneMapped: false })),
      );
      mark.position.set(0, -h / 2 - bottom / 2 + 0.0005, 0.0094);
      group.add(mark);
    }
    const light = new RectAreaLight(0xffffff, 1, w, h);
    light.position.z = 0.012;
    light.lookAt(0, 0, 1);
    /* Drawn lighter, a screen's face lights nothing: the soft spot from the middle screen does that work alone. */
    if (full) group.add(light);
    return { group, glass, material, light, base: 1 };
  }

  /** Places a monitor and gives it an arm from the pole. */
  function mount(screen: Screen, at: V3, yaw: number, armY: number) {
    screen.group.position.copy(at);
    screen.group.rotation.y = yaw;
    world.add(screen.group);
    const back = new Vector3(0, 0, -0.045).applyAxisAngle(new Vector3(0, 1, 0), yaw).add(at);
    const elbow = new Vector3((back.x + 0) / 2, armY, (back.z - 0.37) / 2 - 0.04);
    world.add(rod(new Vector3(0, armY, -0.37), elbow, 0.012, M.metal));
    world.add(rod(elbow, new Vector3(back.x, armY, back.z), 0.012, M.metal));
    world.add(rod(new Vector3(back.x, armY, back.z), back.clone().setY(at.y), 0.01, M.metal));
    const joint = new Mesh(keep(new CylinderGeometry(0.016, 0.016, 0.03, 16)), M.metal);
    joint.position.copy(elbow);
    world.add(joint);
  }

  const main = monitor(0.6, 0.3375, textures.main, true);
  mount(main, new Vector3(0, 1.1, -0.2), 0, 1.06);
  const left = monitor(0.53, 0.298, textures.left, false);
  mount(left, new Vector3(-0.56, 1.08, -0.07), 0.42, 1.04);
  const side = monitor(0.298, 0.53, textures.side, false);
  mount(side, new Vector3(0.53, 1.17, -0.08), -0.55, 1.06);
  main.base = 1.25;
  left.base = 1;
  side.base = 1;
  const monitors = [main, left, side];

  /* ---- the key light, on its own pole at the back left, turned to the seat */

  const KEY_Y = DESK_Y + 0.67;
  const keyPole = rod(new Vector3(-0.86, DESK_Y, -0.36), new Vector3(-0.86, KEY_Y, -0.36), 0.011, M.metal);
  world.add(keyPole);
  const keyClamp = new Mesh(keep(new RoundedBoxGeometry(0.05, 0.04, 0.06, 2, 0.006)), M.metal);
  keyClamp.position.set(-0.86, DESK_Y + 0.02, -0.36);
  world.add(keyClamp);
  contact(-0.86, -0.36, 0.12, 0.1, 0.5);
  const keyPanel = new Group();
  const keyFrame = new Mesh(keep(new RoundedBoxGeometry(0.3, 0.19, 0.03, 3, 0.008)), M.housing);
  keyFrame.castShadow = true;
  keyPanel.add(keyFrame);
  const keyFace = new Mesh(keep(new PlaneGeometry(0.278, 0.168)), M.diffuser);
  keyFace.position.z = 0.0155;
  keyPanel.add(keyFace);
  keyPanel.position.set(-0.79, KEY_Y, -0.3);
  keyPanel.lookAt(0.1, 1.2, 1.1);
  world.add(keyPanel);
  world.add(rod(new Vector3(-0.86, KEY_Y - 0.02, -0.36), keyPanel.position.clone().add(new Vector3(0, 0, -0.03)), 0.008, M.metal));
  const keyLight = new RectAreaLight(0xffffff, 1, 0.278, 0.168);
  keyLight.position.copy(keyPanel.position);
  keyLight.quaternion.copy(keyPanel.quaternion);
  keyLight.translateZ(0.02);
  world.add(keyLight);
  const keySpot = new SpotLight(0xffffff, 1, 4, 0.75, 1, 2);
  keySpot.position.copy(keyPanel.position);
  keySpot.target.position.set(0.05, DESK_Y, 0.3);
  keySpot.castShadow = true;
  keySpot.shadow.mapSize.set(1024, 1024);
  keySpot.shadow.bias = -0.0004;
  keySpot.shadow.normalBias = 0.01;
  keySpot.shadow.radius = 6;
  world.add(keySpot, keySpot.target);

  /* The screens' light on the desk, as one soft spot from the middle screen, so objects cast shadows towards the chair. */
  const screenSpot = new SpotLight(0xffffff, 1, 3, 1.05, 1, 2);
  screenSpot.position.set(0, 1.1, -0.17);
  screenSpot.target.position.set(0, DESK_Y, 0.45);
  screenSpot.castShadow = true;
  screenSpot.shadow.mapSize.set(1024, 1024);
  screenSpot.shadow.bias = -0.0004;
  screenSpot.shadow.normalBias = 0.01;
  screenSpot.shadow.radius = 8;
  world.add(screenSpot, screenSpot.target);

  /* ---- the microphone, on a low arm that swings in under the screens from the back right */

  const micGroup = new Group();
  const micAt = new Vector3(0.43, DESK_Y + 0.215, 0.07);
  const boomBase = new Vector3(0.8, DESK_Y, -0.31);
  const boomTop = new Vector3(0.8, DESK_Y + 0.085, -0.31);
  const boomElbow = new Vector3(0.67, DESK_Y + 0.085, 0.0);
  const boomEnd = new Vector3(0.45, DESK_Y + 0.085, 0.05);
  world.add(rod(boomBase, boomTop.clone().add(new Vector3(0, 0.012, 0)), 0.015, M.metal));
  world.add(rod(boomTop, boomElbow, 0.011, M.metal));
  world.add(rod(boomElbow, boomEnd, 0.011, M.metal));
  for (const at of [boomTop, boomElbow, boomEnd]) {
    const joint = new Mesh(keep(new CylinderGeometry(0.017, 0.017, 0.03, 20)), M.housing);
    joint.position.copy(at);
    joint.castShadow = true;
    world.add(joint);
  }
  const boomClamp = new Mesh(keep(new RoundedBoxGeometry(0.06, 0.05, 0.07, 2, 0.008)), M.metal);
  boomClamp.position.set(0.8, DESK_Y + 0.02, -0.31);
  world.add(boomClamp);
  contact(0.8, -0.31, 0.14, 0.12, 0.55);
  /* The microphone itself: a long dark body, a foam windscreen at the front, held in a ring. Its front is +z. */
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
  micGroup.traverse((o: InstanceType<typeof Object3D>) => {
    o.castShadow = true;
  });
  micGroup.position.copy(micAt);
  micGroup.lookAt(0.02, 1.25, 0.95);
  world.add(micGroup);
  micGroup.updateMatrixWorld(true);
  world.add(rod(micGroup.localToWorld(new Vector3(0, -0.085, -0.04)), boomEnd, 0.007, M.metal));
  /* The cable, from the tail of the microphone down along the arm to the clamp. */
  const cableCurve = new CatmullRomCurve3([
    micGroup.localToWorld(new Vector3(0, 0, -0.118)),
    micGroup.localToWorld(new Vector3(0, -0.05, -0.17)),
    boomEnd.clone().add(new Vector3(0.05, -0.012, -0.03)),
    boomElbow.clone().add(new Vector3(0.0, -0.016, -0.02)),
    boomTop.clone().add(new Vector3(0.02, -0.02, 0.03)),
    new Vector3(0.83, DESK_Y + 0.004, -0.27),
  ]);
  const cable = new Mesh(keep(new TubeGeometry(cableCurve, 80, 0.0028, 8, false)), M.rubber);
  cable.castShadow = true;
  world.add(cable);

  /* ---- the camera, on the desk at the left, its lens towards the room */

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
  const shutter = new Mesh(keep(new CylinderGeometry(0.006, 0.006, 0.006, 16)), M.accent);
  shutter.position.set(0.054, 0.084, 0.022);
  cam.add(shutter);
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
    ring.castShadow = true;
    cam.add(ring);
  }
  const lensGlass = new Mesh(keep(new SphereGeometry(0.026, 32, 16, 0, Math.PI * 2, 0, Math.PI / 5)), M.glass);
  lensGlass.rotation.x = Math.PI / 2;
  lensGlass.position.set(-0.004, 0.04, 0.022 + 0.058);
  cam.add(lensGlass);
  cam.traverse((o: InstanceType<typeof Object3D>) => {
    o.castShadow = true;
  });
  cam.position.set(-0.6, TOP, 0.1);
  cam.rotation.y = 0.55;
  world.add(cam);
  contact(-0.6, 0.1, 0.24, 0.16, 0.75, 0.55);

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
  const penTip = new Mesh(keep(new CylinderGeometry(0.0045, 0.0008, 0.014, 16)), M.metal);
  penTip.rotation.set(Math.PI / 2, 0, -0.9);
  penTip.position.set(0.07 - Math.sin(0.9) * 0.077, 0.014, 0.01 + Math.cos(0.9) * 0.077);
  notebook.add(penTip);
  notebook.position.set(-0.38, TOP, 0.3);
  notebook.rotation.y = 0.14;
  world.add(notebook);
  contact(-0.38, 0.3, 0.36, 0.26, 0.45, 0.14);

  /* ---- the keyboard and the mouse */

  const keyboard = new Group();
  const kbBase = new Mesh(keep(new RoundedBoxGeometry(0.34, 0.02, 0.118, 3, 0.006)), M.metal);
  kbBase.position.y = 0.01;
  kbBase.castShadow = true;
  keyboard.add(kbBase);
  const capGeometry = keep(new RoundedBoxGeometry(0.0165, 0.01, 0.0165, 2, 0.0035));
  const caps = new InstancedMesh(capGeometry, M.keycap, 15 * 5);
  let capCount = 0;
  const capMatrix = new Matrix4();
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 15; col += 1) {
      if (row === 4 && col > 3 && col < 11) continue;
      capMatrix.makeTranslation(-0.1525 + col * 0.0218, 0.024 + row * 0.0012, 0.044 - row * 0.0215);
      caps.setMatrixAt(capCount, capMatrix);
      capCount += 1;
    }
  }
  caps.count = capCount;
  caps.instanceMatrix.needsUpdate = true;
  caps.castShadow = true;
  keyboard.add(caps);
  const space = new Mesh(keep(new RoundedBoxGeometry(0.148, 0.01, 0.0165, 2, 0.0035)), M.keycap);
  space.position.set(-0.1525 + 7 * 0.0218, 0.0288, 0.044 - 4 * 0.0215);
  keyboard.add(space);
  const escape = new Mesh(capGeometry, M.accent);
  escape.position.set(-0.1525, 0.0245, 0.044 - 0.0215 * -0.0);
  escape.position.z = 0.044 - 4 * 0.0215 + 0.0215 * 4;
  keyboard.add(escape);
  keyboard.position.set(-0.02, TOP + 0.003, 0.2);
  keyboard.rotation.set(-0.04, -0.03, 0);
  keyboard.scale.set(1, 1, -1);
  world.add(keyboard);
  contact(-0.02, 0.2, 0.42, 0.18, 0.7, -0.03);

  const mouse = new Mesh(keep(new SphereGeometry(0.032, 32, 20)), M.keycap);
  mouse.scale.set(1, 0.55, 1.75);
  mouse.position.set(0.27, TOP + 0.006, 0.23);
  mouse.rotation.y = -0.12;
  mouse.castShadow = true;
  world.add(mouse);
  contact(0.27, 0.23, 0.09, 0.14, 0.7, -0.12);

  const kbCable = new Mesh(
    keep(
      new TubeGeometry(
        new CatmullRomCurve3([
          new Vector3(-0.02, TOP + 0.012, 0.135),
          new Vector3(-0.06, TOP + 0.004, 0.03),
          new Vector3(0.035, TOP + 0.004, -0.19),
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

  /* ---- a mug, by the microphone's arm: nothing opens from it, a desk has one */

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
  mug.traverse((o: InstanceType<typeof Object3D>) => {
    o.castShadow = true;
  });
  mug.position.set(0.66, TOP, 0.21);
  mug.rotation.y = -0.5;
  world.add(mug);
  contact(0.66, 0.21, 0.13, 0.13, 0.7);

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
  phone.position.set(0.47, TOP, 0.28);
  phone.rotation.y = -0.32;
  world.add(phone);
  contact(0.47, 0.28, 0.12, 0.2, 0.65, -0.32);

  /* ---- the arms of the chair, at the foot of the picture: seen while the chair is pulled up, and in a phone's taller view */

  for (const x of [-0.31, 0.31]) {
    const pad = new Mesh(keep(new RoundedBoxGeometry(0.088, 0.034, 0.27, 4, 0.015)), M.rubber);
    pad.position.set(x, DESK_Y - 0.055, 0.75);
    pad.rotation.y = x < 0 ? -0.07 : 0.07;
    pad.castShadow = true;
    pad.receiveShadow = true;
    world.add(pad);
    const post = new Mesh(keep(new BoxGeometry(0.034, 0.42, 0.058)), M.housing);
    post.position.set(x + Math.sign(x) * 0.018, DESK_Y - 0.28, 0.8);
    world.add(post);
  }

  /* ---- the lights */

  const hemi = new HemisphereLight(0xffffff, 0x000000, 1);
  world.add(hemi);
  const sun = new DirectionalLight(0xffffff, 1);
  sun.position.set(-2.4, 2.8, 1.6);
  sun.target.position.set(0, DESK_Y, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -1.4;
  sun.shadow.camera.right = 1.4;
  sun.shadow.camera.top = 1.4;
  sun.shadow.camera.bottom = -1.4;
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 7;
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 5;
  world.add(sun, sun.target);

  /* The light that comes up over an object under the pointer. */
  const hoverLight = new PointLight(0xffffff, 0, 0.8, 2);
  world.add(hoverLight);
  const box = new Box3();

  /* ---- what can be pointed at: each object's own parts */

  const pick: Record<DeskKind, InstanceType<typeof Object3D>> = {
    screen: main.glass,
    sessions: left.glass,
    names: side.glass,
    notebook,
    mic: micGroup,
    camera: cam,
    phone,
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
    hoverLight.color = new Color(colors.dot);
    M.grille.color = night ? mix(deep, tint, 0.28) : mix(tint, mid, 0.3);
    M.glass.color = mix(deep, "#000000", 0.6);
    M.glass.iridescenceThicknessRange = [180, 520];
    M.paper.color = mix(tint, mid, 0.06);
    M.cover.color = night ? mix(deep, mid, 0.22) : mix(deep, mid, 0.3);
    M.pen.color = new Color(colors.dot);
    M.accent.color = new Color(colors.dot);
    M.accent.emissive = new Color(colors.dot);
    M.accent.emissiveIntensity = night ? 0.35 : 0.05;
    M.diffuser.color = mix(tint, mid, 0.5);
    M.diffuser.emissive = mix(tint, "#ffffff", 0.4);
    M.strip.color = new Color(colors.dot).multiplyScalar(1.6);

    const screenLight = mix(tint, colors.primary, 0.3);
    for (const s of monitors) s.light.color = screenLight;
    screenSpot.color = screenLight;
    wash.color = new Color(colors.dot);
    keyLight.color = mix(tint, "#ffffff", 0.6);
    keySpot.color = mix(tint, "#ffffff", 0.6);
    hemi.color = night ? mix(deep, mid, 0.5) : mix(tint, "#ffffff", 0.3);
    hemi.groundColor = night ? new Color("#000000") : mix(mid, deep, 0.4);
    sun.color = mix("#ffffff", tint, 0.35);
    level = night ? { screen: 1, led: 1, key: 1, sun: 0 } : { screen: 0.45, led: 0.3, key: 0.55, sun: 1 };
    scene.environmentIntensity = night ? 0.14 : 0.75;
    renderer.toneMappingExposure = night ? 1.05 : 0.95;
    redrawAll();
  }

  /* ---- the camera: where the seat is, for the shape of the view */

  let width = 1;
  let height = 1;
  const state = {
    progress: 0,
    shown: 0,
    pointer: { x: 0, y: 0 },
    eased: { x: 0, y: 0 },
    hover: null as DeskKind | null,
    lift: Object.fromEntries(Object.keys(pick).map((k) => [k, 0])) as Record<DeskKind, number>,
  };

  function place() {
    const aspect = width / height;
    const t = smooth(0.8, 1.5, aspect); /* 0 on a phone, 1 on a wide screen */
    const pull = 1 - state.shown; /* the chair, pulled back before it is pulled up */
    const between = (phone: number, wide: number) => phone + (wide - phone) * t;
    /* A wide screen looks across the desk; a phone's tall view looks down on it from a little higher and further back. */
    camera.position.set(
      state.eased.x * 0.06,
      between(1.75, 1.42) - state.eased.y * 0.03 + pull * 0.07,
      between(1.5, 1.3) + pull * 0.5,
    );
    camera.fov = between(60, 45);
    camera.aspect = aspect;
    camera.lookAt(0, between(0.93, 0.98), between(-0.05, -0.15));
    camera.updateProjectionMatrix();
  }

  /* ---- light, as the desk comes into view: the screens wake, then the strip, then the key light */

  function light() {
    const on = state.shown;
    const screens = smooth(0.05, 0.6, on);
    const led = smooth(0.3, 0.85, on);
    const key = smooth(0.5, 1, on);
    for (const s of monitors) {
      const lift = s === main ? state.lift.screen : s === left ? state.lift.sessions : state.lift.names;
      s.material.emissiveIntensity = (0.04 + screens * 0.96) * s.base * (1 + lift * 0.22) * (colors.look === "night" ? 1 : 0.9);
      s.light.intensity = screens * (s === main ? 7 : 4.5) * level.screen;
    }
    phoneScreenMaterial.emissiveIntensity = 0.05 + screens * 0.85 * (1 + state.lift.phone * 0.4);
    screenSpot.intensity = screens * 2.4 * level.screen;
    wash.intensity = led * 30 * level.led;
    M.halo.opacity = led * (colors.look === "night" ? 0.5 : 0.1);
    M.strip.color = new Color(colors.dot).multiplyScalar(0.2 + led * 1.6);
    keyLight.intensity = key * 9 * level.key;
    keySpot.intensity = key * 3.4 * level.key;
    M.diffuser.emissiveIntensity = 0.03 + key * 0.3;
    hemi.intensity = colors.look === "night" ? 0.5 : 0.95;
    sun.intensity = level.sun * 2.3;
    /* Under the pointer, a small light in his cyan comes up over the object. */
    let most: DeskKind | null = null;
    for (const kind of ["notebook", "mic", "camera", "phone"] as DeskKind[]) {
      if (state.lift[kind] > 0.002 && (!most || state.lift[kind] > state.lift[most])) most = kind;
    }
    if (most) {
      box.setFromObject(pick[most]);
      box.getCenter(hoverLight.position);
      hoverLight.position.y = box.max.y + 0.1;
      hoverLight.position.z += 0.08;
      hoverLight.intensity = state.lift[most] * 0.09;
    } else hoverLight.intensity = 0;
  }

  /* ---- where each object is on the screen */

  const corner = new Vector3();
  let lastRects = "";
  function measure() {
    const rects = {} as Record<DeskKind, DeskRect>;
    for (const kind of Object.keys(pick) as DeskKind[]) {
      box.setFromObject(pick[kind]);
      let x0 = Infinity;
      let y0 = Infinity;
      let x1 = -Infinity;
      let y1 = -Infinity;
      for (let i = 0; i < 8; i += 1) {
        corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera);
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
    let moving = false;
    const approach = (from: number, to: number) => {
      const next = from + (to - from) * k;
      if (Math.abs(to - next) > 0.0008) moving = true;
      return Math.abs(to - next) > 0.0008 ? next : to;
    };
    state.shown = approach(state.shown, state.progress);
    state.eased.x = approach(state.eased.x, state.pointer.x);
    state.eased.y = approach(state.eased.y, state.pointer.y);
    for (const kind of Object.keys(state.lift) as DeskKind[]) {
      state.lift[kind] = approach(state.lift[kind], state.hover === kind ? 1 : 0);
    }
    return moving;
  }

  function frame(now: number) {
    raf = 0;
    if (failed) return;
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 1 / 60;
    if (last && ready) noteGap(now - last);
    last = now;
    const moving = settle(dt);
    if (moving || dirty) {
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
    if (visible && moving) raf = requestAnimationFrame(frame);
    else last = 0;
  }

  function kick() {
    if (!raf && visible && !failed) raf = requestAnimationFrame(frame);
  }

  /* The made-up chart moves on, one candle every few seconds, while the desk is in view. */
  const ticker = window.setInterval(() => {
    if (!visible || state.shown < 0.5) return;
    tick += 1;
    drawMain();
    dirty = true;
    kick();
  }, 3200);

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
    dispose() {
      failed = true;
      if (raf) cancelAnimationFrame(raf);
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
