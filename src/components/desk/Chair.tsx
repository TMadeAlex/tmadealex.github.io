"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, MouseEvent, PointerEvent, RefObject } from "react";
import {
  ArmchairIcon,
  BookOpenTextIcon,
  CameraIcon,
  ChartLineUpIcon,
  ClockIcon,
  DeviceMobileIcon,
  FunctionIcon,
  KeyboardIcon,
  LampIcon,
  LaptopIcon,
  MicrophoneStageIcon,
  MouseIcon,
  WarningIcon,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import ChairScene, { KEYS, SCENE } from "@/components/desk/ChairScene";
import type { PlayState } from "@/components/desk/ChairScene";
import type { DeskKind, DeskRect } from "@/components/desk/DeskGL";
import DeskPanel from "@/components/desk/DeskPanel";
import type { Leave } from "@/components/desk/DeskPanel";
import ReplayBar from "@/components/desk/ReplayBar";
import type { ReplayWords } from "@/components/desk/ReplayBar";
import ReplayChart from "@/components/desk/ReplayChart";
import { useDeskGL } from "@/components/desk/useDeskGL";
import Cite, { Quote, Translation } from "@/components/Cite";
import SessionChart from "@/components/schedule/SessionChart";
import type { SessionWords } from "@/components/schedule/SessionChart";
import DeskClock from "@/components/trading/DeskClock";
import GraphicsChoice from "@/components/chrome/GraphicsChoice";
import type { Graphics as GraphicsWords } from "@/data/site";
import type { Session } from "@/data/schedule";
import type { Figure, StreamName } from "@/data/trading";
import type { Cited, Quote as QuoteData } from "@/data/sources";
import { at } from "@/lib/base";
import { setGraphics } from "@/lib/look";
import { fiveToOne, useReplay, windowOf } from "@/lib/replay";
import { useGraphics, useStill } from "@/lib/use-media";

type Kind = DeskKind;
type Lead = "mic" | "camera" | "phone";

interface Spot {
  kind: Kind;
  icon: Icon;
  /** The object's place in the drawing: left, top, width and height, in the drawing's own units. */
  box: [number, number, number, number];
  tag: Tag;
  /** On a phone, if the tag sits elsewhere there. */
  small?: Tag;
  /** Where the tag sits on the modelled desk, and on a phone there. */
  model: Tag;
  modelSmall?: Tag;
}

/** Where a tag sits, as a fraction of its object's box (it may sit just outside it), and which of its ends sits there. */
type Tag = [number, number, ("start" | "middle" | "end")?];

const shift = (tag: Tag) => (tag[2] === "start" ? "0%" : tag[2] === "end" ? "-100%" : "-50%");

/** The three that lead away from the desk, and the five that are only for play. The other four open a panel on it. */
const LEADS: Kind[] = ["mic", "camera", "phone"];
const PLAY: Kind[] = ["chair", "keyboard", "mouse", "laptop", "lamp"];

/* In reading order: the screens, the notebook, the three that lead elsewhere, then the things to play with. */
const SPOTS: Spot[] = [
  { kind: "screen", icon: ChartLineUpIcon, box: [452, 170, 696, 396], tag: [0.5, 0.96], small: [0.5, 1.04], model: [0.5, 0.95], modelSmall: [0.5, 1.06] },
  { kind: "names", icon: FunctionIcon, box: [296, 180, 144, 312], tag: [0.5, 1.06], small: [0.08, 1.06, "start"], model: [0.5, 1.06], modelSmall: [0.05, -0.08, "start"] },
  { kind: "sessions", icon: ClockIcon, box: [1160, 180, 144, 312], tag: [0.5, 1.06], small: [0.92, 1.06, "end"], model: [0.5, 1.06], modelSmall: [0.95, -0.08, "end"] },
  { kind: "notebook", icon: BookOpenTextIcon, box: [352, 840, 274, 186], tag: [0.5, 1.04], model: [0.5, 0.98], modelSmall: [0.5, 1.1] },
  { kind: "mic", icon: MicrophoneStageIcon, box: [1108, 372, 64, 150], tag: [1.1, 0.5, "start"], small: [0.5, -0.12], model: [1.08, 0.4, "start"], modelSmall: [0.5, -0.2] },
  { kind: "camera", icon: CameraIcon, box: [756, 84, 88, 58], tag: [1.12, 0.5, "start"], model: [1.12, 0.5, "start"], modelSmall: [1.1, 0.5, "start"] },
  { kind: "phone", icon: DeviceMobileIcon, box: [1116, 798, 168, 214], tag: [0.5, -0.1], model: [0.5, -0.14], modelSmall: [1, 1.1, "end"] },
  { kind: "chair", icon: ArmchairIcon, box: [1220, 1036, 380, 264], tag: [0.4, 0.12], model: [0.5, 0.2], modelSmall: [0.5, 0.2] },
  { kind: "keyboard", icon: KeyboardIcon, box: [616, 812, 368, 110], tag: [0.5, 1.2], model: [0.5, 1.2] },
  { kind: "mouse", icon: MouseIcon, box: [1026, 826, 70, 86], tag: [0.5, 1.2], model: [0.5, 1.25] },
  { kind: "laptop", icon: LaptopIcon, box: [298, 628, 244, 170], tag: [0.5, -0.12], model: [0.5, -0.12] },
  { kind: "lamp", icon: LampIcon, box: [130, 96, 172, 206], tag: [0.6, 1.08], model: [0.6, 1.1], modelSmall: [0.9, 1.1, "end"] },
];

export interface ChairWords {
  title: string;
  intro: string;
  label: string;
  madeUp: string;
  note: string;
  objects: Record<Kind, { label: string; line: string }>;
  leave: { line: string; page: string; web: string; go: string; stay: string };
  where: Record<Lead, string>;
  replay: ReplayWords;
  screens: { live: string; replay: string; slower: string; tape: string; candle: string };
  toggles: { lidOpen: string; lidClose: string; lampOn: string; lampOff: string };
  back: string;
  /** Said under the desk if it stays slow to draw even at its fewest pixels: a way to draw it lighter, or to show the drawing. */
  slow: { line: string; lighter: string; still: string; keep: string };
}

interface ChairProps {
  words: ChairWords;
  /** The small words of the desk at the top of the page, for the full screen. */
  desk: {
    brand: string;
    eastern: string;
    yours: string;
    chartLabel: string;
    illustration: string;
    illustrationLong: string;
    axis: string;
    average: string;
    namesNote: string;
    taught: string;
  };
  names: StreamName[];
  figures: Figure[];
  risk: { title: string; his: QuoteData; plain: string; rule: QuoteData };
  schedule: {
    zone: string;
    days: number[];
    sessions: Session[];
    words: SessionWords & { check: string };
    posted: Cited & { text: string; translation?: string };
  };
  /** Where the microphone, the camera and the phone lead, in the page's language. */
  links: Record<Lead, string>;
  close: string;
  locale: string;
  /** The words of "How much it draws" (site.ts, graphics), for the choice that stays under the desk. */
  graphics: GraphicsWords;
}

/** Whether an element is on the screen, or nearly, kept up to date. */
function useInView(ref: RefObject<HTMLElement | null>) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const watcher = new IntersectionObserver((entries) => setSeen(entries.some((entry) => entry.isIntersecting)), { rootMargin: "200px 0px" });
    watcher.observe(node);
    return () => watcher.disconnect();
  }, [ref]);
  return seen;
}

const clamp = (v: number, lo = -1, hi = 1) => Math.min(hi, Math.max(lo, v));

/**
 * The chair at the end of the trading page: his desk as it looks from the seat,
 * made to be played with. It is shown two ways, and both are made for this page:
 *
 * - modelled and lit (DeskGL.ts, with the `three` package), where the device
 *   can draw it and the visitor has not asked for less. As the desk comes up
 *   the screen the chair is pulled up to it and the room wakes;
 * - drawn (ChairScene.tsx), for a device that asks for less motion, saves data
 *   or cannot draw the model, for "still", and until the model is ready. It is
 *   complete: everything below works on it too.
 *
 * Every object is a real button, laid over the picture and listed in reading
 * order for a screen reader. Seven open something, always through one panel
 * (DeskPanel.tsx): the four screens (the replay full screen), the screen on the
 * left (the names from his streams), the screen on the right (his sessions),
 * the notebook (his figures with the risk note), and the three that lead away
 * (the microphone to his YouTube channel, the camera to the photography page,
 * the phone to the contact page), which first say where they lead and that the
 * visitor is leaving the desk, with Go and Stay.
 *
 * Five are only for play, and each answers the pointer, a finger and the keys:
 * the chair turns (drag it, press it, or its arrow keys), the keyboard's keys go
 * down (its arrow keys step the replay, the space bar plays it, L goes live),
 * the mouse slides and scrubs the replay, the laptop's lid opens and shuts, and
 * the softbox goes off and on. The microphone's arm swings when it is dragged,
 * or with its arrow keys. Dragging across the four screens scrubs the replay.
 * Nothing is kept, and nothing is fetched from anywhere else.
 */
export default function Chair({ words, desk, names, figures, risk, schedule, links, close, locale, graphics: graphicsWords }: ChairProps) {
  const still = useStill();
  const [open, setOpen] = useState<Kind | null>(null);
  const [pointed, setPointed] = useState<Kind | null>(null);
  const spots = useRef<Partial<Record<Kind, HTMLElement | null>>>({});
  const last = useRef<Kind | null>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const glRef = useRef<HTMLDivElement>(null);
  const tagSizes = useRef<{ vw: number; sizes: Record<Kind, [number, number]> } | null>(null);
  const inView = useInView(viewRef);
  const replay = useReplay(inView, still);

  /* What the visitor has moved: kept here for the drawing, and sent to the model as it changes. */
  const [play, setPlay] = useState<PlayState>({ mic: { swing: 0, tilt: 0 }, chair: 0, mouse: { x: 0, z: 0 }, lid: true, lamp: true, pressed: null });
  const playRef = useRef(play);
  useEffect(() => {
    playRef.current = play;
  });

  /*
   * On the modelled desk each button sits where its object is on the screen, as
   * the model reports it (a button is never smaller than a fingertip), and its
   * tag is kept inside the view and clear of the other tags. Written straight
   * to the buttons, since it changes with every frame the desk moves. With the
   * drawing, the stylesheet places them, from the drawing's own units.
   */
  const place = useCallback((rects: Record<DeskKind, DeskRect> | null) => {
    const view = viewRef.current;
    if (!rects || !view) {
      for (const { kind } of SPOTS) {
        const node = spots.current[kind];
        if (!node) continue;
        node.style.left = node.style.top = node.style.width = node.style.height = "";
        const tag = node.firstElementChild as HTMLElement | null;
        if (tag) tag.style.left = tag.style.top = tag.style.transform = "";
      }
      tagSizes.current = null;
      return;
    }
    const vw = view.clientWidth;
    const vh = view.clientHeight;
    /* The tags' sizes are read once for each width of the view, not with every frame. */
    if (!tagSizes.current || tagSizes.current.vw !== vw) {
      const sizes = {} as Record<Kind, [number, number]>;
      for (const { kind } of SPOTS) {
        const tag = spots.current[kind]?.firstElementChild as HTMLElement | null;
        sizes[kind] = tag ? [tag.offsetWidth, tag.offsetHeight] : [0, 0];
      }
      tagSizes.current = { vw, sizes };
    }
    const narrow = vw < 560;
    const edge = 6;
    const laid = SPOTS.map(({ kind, model: wide, modelSmall }) => {
      /*
       * Only the part of an object that is in the view can be pressed. An object out of it altogether (the chair's
       * arms, below a wide view) gets a button at the foot of the view, where the visitor sits.
       */
      const full = rects[kind];
      const x0 = Math.max(full.x, 0);
      const y0 = Math.max(full.y, 0);
      const x1 = Math.min(full.x + full.w, vw);
      const y1 = Math.min(full.y + full.h, vh);
      const rect =
        x1 - x0 > 12 && y1 - y0 > 12
          ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
          : kind === "chair"
            ? { x: vw / 2 - 80, y: vh - 52, w: 160, h: 48 }
            : { x: Math.min(Math.max(full.x, 0), vw - 44), y: Math.min(Math.max(full.y, 0), vh - 44), w: 44, h: 44 };
      const w = Math.min(Math.max(rect.w, 44), vw);
      const h = Math.min(Math.max(rect.h, 44), vh);
      const x = Math.min(Math.max(rect.x - (w - rect.w) / 2, 0), Math.max(vw - w, 0));
      const y = Math.min(Math.max(rect.y - (h - rect.h) / 2, 0), Math.max(vh - h, 0));
      const anchorAt = narrow ? (modelSmall ?? wide) : wide;
      const [tw, th] = tagSizes.current?.sizes[kind] ?? [0, 0];
      const anchor = anchorAt[2] === "start" ? 0 : anchorAt[2] === "end" ? tw : tw / 2;
      return {
        kind,
        x,
        y,
        w,
        h,
        tw,
        th,
        tx: Math.min(Math.max(x + w * anchorAt[0] - anchor, edge), Math.max(vw - tw - edge, edge)),
        ty: Math.min(Math.max(y + h * anchorAt[1] - th / 2, edge), Math.max(vh - th - edge, edge)),
      };
    });
    /* No tag covers another (of the tags that always show): where two meet, the lower one moves down and the upper one up. */
    const shown = laid.filter((spot) => !PLAY.includes(spot.kind));
    for (let pass = 0; pass < 4; pass += 1) {
      for (let i = 0; i < shown.length; i += 1) {
        for (let j = i + 1; j < shown.length; j += 1) {
          const a = shown[i];
          const b = shown[j];
          const gap = 4;
          if (a.tx + a.tw + gap <= b.tx || b.tx + b.tw + gap <= a.tx) continue;
          const upper = a.ty <= b.ty ? a : b;
          const lower = upper === a ? b : a;
          const over = upper.ty + upper.th + gap - lower.ty;
          if (over <= 0) continue;
          upper.ty = Math.max(upper.ty - over / 2, edge);
          lower.ty = Math.min(lower.ty + over / 2, vh - lower.th - edge);
        }
      }
    }
    for (const spot of laid) {
      const node = spots.current[spot.kind];
      if (!node) continue;
      node.style.left = `${spot.x}px`;
      node.style.top = `${spot.y}px`;
      node.style.width = `${spot.w}px`;
      node.style.height = `${spot.h}px`;
      const tag = node.firstElementChild as HTMLElement | null;
      if (!tag) continue;
      tag.style.left = `${spot.tx - spot.x}px`;
      tag.style.top = `${spot.ty - spot.y}px`;
      tag.style.transform = "none";
    }
  }, []);

  const graphics = useGraphics();
  const level = graphics === "lighter" ? "lighter" : "full";
  const { mode, desk: model, slow } = useDeskGL(
    viewRef,
    glRef,
    {
      brand: desk.brand,
      madeUp: words.madeUp,
      zone: desk.eastern,
      yours: desk.yours,
      live: words.screens.live,
      replay: words.screens.replay,
      slower: words.screens.slower,
      tape: words.screens.tape,
      candle: words.screens.candle,
      sessions: schedule.sessions.map(({ short, start, end }) => ({ short, start, end })),
      names: names.map((n) => n.name),
      locale,
    },
    place,
    level,
  );
  /* The offer, if the desk stays slow: one step less (lighter, then the drawing). "Keep it" puts it away for this visit. */
  const [kept, setKept] = useState<string | null>(null);
  const offer = slow && mode === "on" && kept !== level ? (level === "full" ? "lighter" : "still") : null;

  /* The replay on the model's screens, sent again whenever it moves on or the model is (re)built. */
  useEffect(() => {
    const m = model.current;
    if (!m || mode !== "on") return;
    const s = replay.state;
    m.setReplay({ candles: windowOf(s), slower: fiveToOne(s), at: s.at, newest: s.newest, live: s.live, playing: s.playing });
  }, [replay.state, mode, model]);
  /* Whatever the visitor moved, for the model. */
  useEffect(() => {
    const m = model.current;
    if (!m || mode !== "on") return;
    m.setMic(play.mic.swing, play.mic.tilt);
    m.setChair(play.chair);
    m.setMouse(play.mouse.x, play.mouse.z);
    m.setLid(play.lid);
    m.setLamp(play.lamp);
  }, [play, mode, model]);

  const point = (kind: Kind | null) => {
    setPointed(kind);
    model.current?.setHover(kind);
  };

  /* The pointer moves the visitor's head a little, and the camera over the screens turns to it: a mouse only, never a finger. */
  const onLook = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || !model.current) return;
    const box = event.currentTarget.getBoundingClientRect();
    model.current.setPointer(((event.clientX - box.left) / box.width) * 2 - 1, ((event.clientY - box.top) / box.height) * 2 - 1);
  };

  /* ---- the things that move */

  const moveMic = (swing: number, tilt: number) => setPlay((p) => ({ ...p, mic: { swing: clamp(swing), tilt: clamp(tilt) } }));
  const turnChair = (turn: number) => setPlay((p) => ({ ...p, chair: clamp(turn) }));
  const slideMouse = (x: number, z: number) => setPlay((p) => ({ ...p, mouse: { x: clamp(x), z: clamp(z) } }));
  const toggleLid = () => setPlay((p) => ({ ...p, lid: !p.lid }));
  const toggleLamp = () => setPlay((p) => ({ ...p, lamp: !p.lamp }));
  const pressTimer = useRef(0);
  const press = (which: number) => {
    const i = ((which % KEYS.length) + KEYS.length) % KEYS.length;
    model.current?.pressKey(i);
    setPlay((p) => ({ ...p, pressed: i }));
    window.clearTimeout(pressTimer.current);
    pressTimer.current = window.setTimeout(() => setPlay((p) => ({ ...p, pressed: null })), 160);
  };
  /* A press on the chair: it turns a little way and back, as a chair does when someone sits down in it. */
  const wiggleTimer = useRef(0);
  const wiggle = () => {
    turnChair(playRef.current.chair > 0 ? -0.55 : 0.55);
    window.clearTimeout(wiggleTimer.current);
    wiggleTimer.current = window.setTimeout(() => turnChair(0), still ? 900 : 520);
  };
  useEffect(
    () => () => {
      window.clearTimeout(pressTimer.current);
      window.clearTimeout(wiggleTimer.current);
    },
    [],
  );

  /* ---- a drag: on the screens it scrubs the replay; on the microphone, the chair or the mouse, it moves them */

  const drag = useRef<{ kind: Kind; id: number; x: number; y: number; moved: boolean; a: number; b: number; at: number } | null>(null);
  const dragged = useRef(false);

  const onPointerDown = (kind: Kind) => (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    const p = playRef.current;
    const [a, b] = kind === "mic" ? [p.mic.swing, p.mic.tilt] : kind === "mouse" ? [p.mouse.x, p.mouse.z] : [0, 0];
    drag.current = { kind, id: event.pointerId, x: event.clientX, y: event.clientY, moved: false, a, b, at: replay.state.at };
    dragged.current = false;
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    const dx = event.clientX - d.x;
    const dy = event.clientY - d.y;
    if (!d.moved) {
      if (Math.hypot(dx, dy) < 6 || !["screen", "mic", "chair", "mouse"].includes(d.kind)) return;
      d.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    const view = viewRef.current;
    const vw = view?.clientWidth || 800;
    const vh = view?.clientHeight || 500;
    /* Dragging the chart to the right brings earlier candles in, as on a platform. */
    if (d.kind === "screen") replay.go(d.at - dx / (vw / 90));
    if (d.kind === "mic") moveMic(d.a + dx / (vw * 0.25), d.b + dy / (vh * 0.3));
    if (d.kind === "chair") turnChair(dx / (vw * 0.3));
    if (d.kind === "mouse") {
      slideMouse(d.a + dx / (vw * 0.1), d.b + dy / (vh * 0.12));
      replay.go(d.at + dx / (vw / 160));
    }
  };

  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.id !== event.pointerId || !d.moved) return;
    dragged.current = true;
    /* The chair comes back round when it is let go. */
    if (d.kind === "chair") turnChair(0);
  };

  /* ---- a press: open, toggle, or play */

  const choose = (kind: Kind) => {
    last.current = kind;
    setOpen(kind);
  };

  const onActivate = (kind: Kind) => (event: MouseEvent<HTMLElement>) => {
    /* The click that ends a drag does nothing more. */
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    if (kind === "chair") return wiggle();
    if (kind === "laptop") return toggleLid();
    if (kind === "lamp") return toggleLamp();
    if (kind === "mouse") {
      const p = playRef.current;
      return slideMouse(p.mouse.x > 0 ? -0.5 : 0.5, p.mouse.z > 0 ? -0.3 : 0.3);
    }
    if (kind === "keyboard") {
      /* Under a pointer, the key under it; from the keyboard, the next one along. */
      const box = event.currentTarget.getBoundingClientRect();
      if (event.detail > 0 && box.width > 0) {
        const col = Math.floor(((event.clientX - box.left) / box.width) * 14);
        const row = Math.floor(((event.clientY - box.top) / box.height) * 4);
        return press(clamp(row, 0, 3) * 14 + clamp(col, 0, 13));
      }
      return press((playRef.current.pressed ?? 20) + 1);
    }
    choose(kind);
  };

  /* ---- the keys, for anyone working the desk from the keyboard */

  const onKey = (kind: Kind) => (event: KeyboardEvent<HTMLElement>) => {
    const key = event.key;
    const p = playRef.current;
    let done = true;
    if (kind === "mic" && key.startsWith("Arrow")) {
      const step = 0.2;
      if (key === "ArrowLeft") moveMic(p.mic.swing - step, p.mic.tilt);
      else if (key === "ArrowRight") moveMic(p.mic.swing + step, p.mic.tilt);
      else if (key === "ArrowUp") moveMic(p.mic.swing, p.mic.tilt - step);
      else moveMic(p.mic.swing, p.mic.tilt + step);
    } else if (kind === "chair" && (key === "ArrowLeft" || key === "ArrowRight")) {
      if (!event.repeat) turnChair(key === "ArrowLeft" ? -0.7 : 0.7);
    } else if (kind === "mouse" && key.startsWith("Arrow")) {
      const dx = key === "ArrowLeft" ? -0.15 : key === "ArrowRight" ? 0.15 : 0;
      const dz = key === "ArrowUp" ? -0.15 : key === "ArrowDown" ? 0.15 : 0;
      slideMouse(p.mouse.x + dx, p.mouse.z + dz);
      if (dx) replay.step(dx > 0 ? 1 : -1);
    } else if ((kind === "keyboard" || kind === "screen") && (key === "ArrowLeft" || key === "ArrowRight")) {
      replay.step(key === "ArrowLeft" ? -1 : 1);
      if (kind === "keyboard") press(key === "ArrowLeft" ? 51 : 53);
    } else if (kind === "keyboard" && key === " ") {
      replay.togglePlay();
      press(48);
    } else if (kind === "keyboard" && (key === "l" || key === "L" || key === "End")) {
      replay.toLive();
      press(36);
    } else if (kind === "keyboard" && key === "Home") {
      replay.go(0);
    } else if (kind === "keyboard" && key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      press(key.toLowerCase().charCodeAt(0) * 7);
    } else done = false;
    if (done) event.preventDefault();
  };

  const onKeyUp = (kind: Kind) => (event: KeyboardEvent<HTMLElement>) => {
    if (kind === "chair" && (event.key === "ArrowLeft" || event.key === "ArrowRight")) turnChair(0);
  };

  /* Closing the panel: the keyboard goes back to the object it came from. */
  const onClosed = () => {
    setOpen(null);
    const back = last.current ? spots.current[last.current] : null;
    back?.focus({ preventScroll: true });
  };

  const shown = pointed ? words.objects[pointed].line : words.note;
  const lead = open && LEADS.includes(open) ? (open as Lead) : null;
  const leave: Leave | null = lead
    ? { href: links[lead].startsWith("/") ? at(links[lead]) : links[lead], where: words.where[lead], web: links[lead].startsWith("http") }
    : null;
  const panelIcon = open ? SPOTS.find((s) => s.kind === open)?.icon : null;

  return (
    <>
      <div
        ref={viewRef}
        className="chair-view"
        role="group"
        aria-label={words.label}
        data-desk={mode}
        style={{ "--turn": play.chair } as CSSProperties}
        onPointerMove={onLook}
        onPointerLeave={() => model.current?.setPointer(null)}
      >
        <div className="chair-canvas">
          <ChairScene
            brand={desk.brand}
            madeUp={words.madeUp}
            sessions={schedule.sessions.map(({ short, start, end }) => ({ short, start, end }))}
            names={names.map((n) => n.name)}
            replay={replay.state}
            play={play}
            screens={words.screens}
            zone={desk.eastern}
            yours={desk.yours}
            locale={locale}
          />
        </div>
        <div ref={glRef} className="chair-gl" aria-hidden="true" />
        <div className="chair-lens" aria-hidden="true" />
        <ul className="chair-spots">
          {SPOTS.map(({ kind, icon: SpotIcon, box, tag, small }) => {
            const [x, y, w, h] = box;
            const style = {
              "--x": x / SCENE.width,
              "--y": y / SCENE.height,
              "--w": w / SCENE.width,
              "--h": h / SCENE.height,
              "--tag-x": `${tag[0] * 100}%`,
              "--tag-y": `${tag[1] * 100}%`,
              "--tag-shift": shift(tag),
              ...(small
                ? { "--tag-x-sm": `${small[0] * 100}%`, "--tag-y-sm": `${small[1] * 100}%`, "--tag-shift-sm": shift(small) }
                : {}),
            } as CSSProperties;
            const object = words.objects[kind];
            const toggle =
              kind === "laptop" ? (play.lid ? words.toggles.lidClose : words.toggles.lidOpen) : kind === "lamp" ? (play.lamp ? words.toggles.lampOff : words.toggles.lampOn) : null;
            return (
              <li key={kind}>
                <button
                  type="button"
                  className={`chair-spot chair-spot-${kind}${PLAY.includes(kind) ? " chair-spot-play" : ""}`}
                  style={style}
                  aria-haspopup={PLAY.includes(kind) ? undefined : "dialog"}
                  aria-label={toggle ? `${object.label}: ${toggle}` : undefined}
                  ref={(node) => {
                    spots.current[kind] = node;
                  }}
                  onPointerEnter={() => point(kind)}
                  onPointerLeave={() => point(null)}
                  onFocus={() => point(kind)}
                  onBlur={() => point(null)}
                  onPointerDown={onPointerDown(kind)}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={() => {
                    drag.current = null;
                  }}
                  onClick={onActivate(kind)}
                  onKeyDown={onKey(kind)}
                  onKeyUp={onKeyUp(kind)}
                >
                  <span className="chair-tag">
                    <span className="chair-tag-dot" aria-hidden="true" />
                    <SpotIcon weight="duotone" aria-hidden="true" className="chair-tag-icon" />
                    <span className="chair-tag-word">{object.label}</span>
                    <span className="sr-only">. {object.line}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <ReplayBar replay={replay} words={words.replay} />
      {offer ? (
        <div className="chair-offer" role="group" aria-labelledby="chair-offer-line">
          <p id="chair-offer-line" className="chair-offer-line">
            {words.slow.line}
          </p>
          <div className="chair-offer-buttons">
            <button type="button" className="chair-offer-take" onClick={() => setGraphics(offer)}>
              {offer === "lighter" ? words.slow.lighter : words.slow.still}
            </button>
            <button type="button" className="chair-offer-keep" onClick={() => setKept(level)}>
              {words.slow.keep}
            </button>
          </div>
        </div>
      ) : null}
      <p className="sr-only" role="status">
        {offer ? words.slow.line : ""}
      </p>
      {/*
        * How much the site draws, always here under the desk: full, lighter or still. The offer above shows only
        * while one build of the model is slow, and goes once a button is pressed or the model is built again (a
        * new look, a new level, a drawing context the browser took back). So this stays, whatever the desk is
        * doing, and it is the same choice as in the welcome and the menu. For a device that asks for less motion
        * the drawing shows whatever is chosen, so "still" is marked.
        */}
      <div className="chair-graphics">
        <GraphicsChoice words={graphicsWords} value={still ? "still" : graphics} variant="row" />
      </div>
      <p className="chair-line" aria-hidden="true">
        {shown}
      </p>
      <p className="sr-only">{words.note}</p>

      {/* The one panel every object opens: what it holds, or, for the three that lead away, where they lead. */}
      <DeskPanel
        open={open}
        variant={open === "screen" ? "station" : "card"}
        title={open === "screen" ? desk.brand : open ? words.objects[open].label : ""}
        line={open ? words.objects[open].line : ""}
        icon={panelIcon}
        leave={leave}
        words={{ close, back: words.back, leave: words.leave }}
        from={() => (last.current ? (spots.current[last.current] ?? null) : null)}
        still={still}
        onClosed={onClosed}
        bar={<DeskClock zone={schedule.zone} words={{ eastern: desk.eastern, yours: desk.yours }} />}
      >
        {open === "screen" ? (
          <>
            <div className="chair-station-grid">
              <div className="term-panel chair-station-chart">
                <ReplayChart state={replay.state} madeUp={words.madeUp} />
                <ReplayBar replay={replay} words={words.replay} note={false} />
              </div>
              <div className="term-panel chair-station-side">
                <SessionChart sessions={schedule.sessions} days={schedule.days} zone={schedule.zone} words={schedule.words}>
                  <span className="session-posted">“{schedule.posted.text}”</span> <Cite {...schedule.posted} dated />
                  <Translation text={schedule.posted.translation} />
                  <span className="session-check">{schedule.words.check}</span>
                </SessionChart>
              </div>
            </div>
            <p className="chair-station-note">{words.note}</p>
          </>
        ) : null}

        {open === "sessions" ? (
          <div className="chair-card-body on-dark chair-card-screen">
            <SessionChart sessions={schedule.sessions} days={schedule.days} zone={schedule.zone} words={schedule.words}>
              <span className="session-posted">“{schedule.posted.text}”</span> <Cite {...schedule.posted} dated />
              <Translation text={schedule.posted.translation} />
              <span className="session-check">{schedule.words.check}</span>
            </SessionChart>
          </div>
        ) : null}

        {open === "names" ? (
          <div className="chair-card-body">
            <p className="chair-card-note">{desk.namesNote}</p>
            <ul className="chair-names">
              {names.map((entry) => (
                <li key={entry.id} className="chair-name">
                  <p className="chair-name-title">{entry.name}</p>
                  <p className="chair-name-heard">{entry.heard}</p>
                  {entry.line ? (
                    <>
                      <p className="chair-name-line" lang="en">
                        “{entry.line}”
                      </p>
                      <Translation text={entry.translation} />
                    </>
                  ) : null}
                  {entry.note ? <p className="chair-name-note">{entry.note}</p> : null}
                  {entry.cite ? (
                    <p className="chair-name-cite">
                      <Cite {...entry.cite} />
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
            <p className="chair-card-note">{desk.taught}</p>
          </div>
        ) : null}

        {open === "notebook" ? (
          <div className="chair-card-body">
            <dl className="figures">
              {figures.map((figure) => (
                <div key={figure.id} className={`figure-row figure-${figure.id}`}>
                  <dt>{figure.label}</dt>
                  <dd>
                    <p className="figure-value" lang="en">
                      {figure.value}
                    </p>
                    <Translation text={figure.translation} />
                    {figure.note ? <p className="figure-note">{figure.note}</p> : null}
                    <p className="figure-cites">
                      {figure.cites.map((cite, i) => (
                        <span key={`${cite.source}-${cite.at ?? i}`}>
                          <Cite {...cite} dated={i === 0} />
                        </span>
                      ))}
                    </p>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="chair-risk" role="note" aria-labelledby="chair-risk-title">
              <h3 id="chair-risk-title" className="chair-risk-title">
                <WarningIcon weight="duotone" aria-hidden="true" />
                {risk.title}
              </h3>
              <Quote quote={risk.his} />
              <p className="chair-risk-plain">{risk.plain}</p>
              <Quote quote={risk.rule} />
            </div>
          </div>
        ) : null}
      </DeskPanel>
    </>
  );
}
