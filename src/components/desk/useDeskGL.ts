"use client";

import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import type { DeskColors, DeskGL, DeskKind, DeskLevel, DeskRect } from "@/components/desk/DeskGL";
import { useLook, useParty, useStill } from "@/lib/use-media";

/**
 * Which picture of the desk the visitor sees:
 *   "still"   the drawing (ChairScene.tsx), and nothing more is loaded. For less
 *             motion, a data saver, no WebGL, or when the 3D desk could not be
 *             built at all;
 *   "waiting" the drawing, while the 3D desk could still be loaded;
 *   "loading" the drawing, while the 3D desk loads and draws its first picture
 *             (or is built again after the browser took its context away);
 *   "on"      the 3D desk (DeskGL.ts), with the drawing faded out under it.
 */
export type DeskMode = "still" | "waiting" | "loading" | "on";

interface DeskWords {
  brand: string;
  madeUp: string;
  zone: string;
  sessions: { short: string; start: string; end: string }[];
  names: string[];
}

type Connection = { saveData?: boolean };

/** Whether this device should be offered the 3D desk at all: not one that saves data, and only one that can draw it. */
function canDraw(): boolean {
  const connection = (navigator as Navigator & { connection?: Connection }).connection;
  if (connection?.saveData) return false;
  try {
    const probe = document.createElement("canvas").getContext("webgl2");
    if (!probe) return false;
    probe.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/** A colour the page has in CSS (any form the browser knows), as a hex value the 3D desk can use. */
function toHex(css: string, scratch: CanvasRenderingContext2D): string {
  const rgb = css.match(/^rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/);
  if (rgb) return `#${[rgb[1], rgb[2], rgb[3]].map((n) => Number(n).toString(16).padStart(2, "0")).join("")}`;
  scratch.clearRect(0, 0, 1, 1);
  scratch.fillStyle = "#000";
  scratch.fillStyle = css;
  scratch.fillRect(0, 0, 1, 1);
  const [r, g, b] = scratch.getImageData(0, 0, 1, 1).data;
  return `#${[r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("")}`;
}

/** The desk's colours, read from the page, so the looks and PARTY_MODE follow. */
function readColors(host: HTMLElement): DeskColors {
  const probe = document.createElement("span");
  probe.style.display = "none";
  host.appendChild(probe);
  const scratch = document.createElement("canvas").getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D;
  const read = (name: string) => {
    probe.style.color = `var(${name})`;
    return toHex(getComputedStyle(probe).color, scratch);
  };
  const colors: DeskColors = {
    look: document.documentElement.dataset.theme === "morning" ? "morning" : "night",
    dot: read("--dot"),
    deep: read("--tone-deep"),
    mid: read("--tone-mid"),
    tint: read("--tone-tint"),
    primary: read("--tone-primary"),
  };
  probe.remove();
  return colors;
}

/** The faces the page is set in, for the words on the screens. */
function readFonts(host: HTMLElement) {
  const probe = document.createElement("span");
  probe.style.display = "none";
  host.appendChild(probe);
  probe.style.fontFamily = "var(--font-sans)";
  const sans = getComputedStyle(probe).fontFamily;
  probe.style.fontFamily = "var(--font-mono)";
  const mono = getComputedStyle(probe).fontFamily;
  probe.remove();
  return { sans, mono };
}

/** How long to wait before building the desk again, after the browser took its context away or a build failed. */
const AGAIN = [400, 1500, 4000];

/**
 * The 3D desk: loaded only when the desk comes near, only where the device can
 * draw it, and never for a device that asks for less motion or saves data. Its
 * picture follows the look and PARTY_MODE, rests while the desk is out of view,
 * and hands back where each object is (onRects), so the buttons sit on them.
 *
 * It stays up. Slow frames make it draw fewer pixels (DeskGL.ts), never give up;
 * if even the fewest are slow, `slow` turns true, once, and the desk goes on.
 * If the browser takes its drawing context away (it may, under memory pressure,
 * after sleep, or for a tab left in the background), the drawing shows for a
 * moment and the desk is built again on a fresh canvas, up to three times a
 * visit. Each build gets a canvas of its own, made here inside `host`.
 */
export function useDeskGL(
  view: RefObject<HTMLDivElement | null>,
  host: RefObject<HTMLDivElement | null>,
  words: DeskWords,
  onRects: (rects: Record<DeskKind, DeskRect> | null) => void,
  level: DeskLevel = "full",
) {
  const still = useStill();
  const look = useLook();
  const party = useParty();
  /* Whether the desk has come near (once true, it stays), and whether this device can draw it (asked then). */
  const [near, setNear] = useState(false);
  const [able, setAble] = useState<boolean | null>(null);
  /* Which build this is: a lost context or a failed build moves it on. After the last, the drawing stays. */
  const [attempt, setAttempt] = useState(0);
  const [gone, setGone] = useState(false);
  const [on, setOn] = useState(false);
  const [slow, setSlow] = useState(false);
  const desk = useRef<DeskGL | null>(null);
  const wordsRef = useRef(words);
  const rectsRef = useRef(onRects);

  useEffect(() => {
    wordsRef.current = words;
    rectsRef.current = onRects;
  });

  /* Wait for the desk to come near, then see whether it can be drawn here. Less motion never asks. */
  useEffect(() => {
    const node = view.current;
    if (still || near || !node) return;
    const watcher = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        watcher.disconnect();
        setAble(canDraw());
        setNear(true);
      },
      { rootMargin: "900px 0px" },
    );
    watcher.observe(node);
    return () => watcher.disconnect();
  }, [still, near, view]);

  const want = !still && !gone && near && able === true;
  const mode: DeskMode = still || gone || able === false ? "still" : on ? "on" : near ? "loading" : "waiting";

  /* Build the desk: load the module, wait for the page's faces, make a canvas, and draw. */
  useEffect(() => {
    if (!want) return;
    const node = view.current;
    const place = host.current;
    if (!node || !place) return;
    let done = false;
    let made: DeskGL | null = null;
    let again = 0;
    const cleanups: (() => void)[] = [];
    const surface = document.createElement("canvas");
    surface.className = "chair-gl-canvas";
    place.appendChild(surface);

    /* Something went wrong with this build: show the drawing, and try again a little later, or stop trying. */
    const retry = () => {
      if (done) return;
      done = true;
      made?.dispose();
      made = null;
      desk.current = null;
      rectsRef.current(null);
      setOn(false);
      if (attempt >= AGAIN.length) {
        setGone(true);
        return;
      }
      again = window.setTimeout(() => setAttempt((n) => n + 1), AGAIN[attempt]);
    };

    (async () => {
      try {
        const [{ createDesk }] = await Promise.all([import("@/components/desk/DeskGL"), document.fonts?.ready]);
        if (done) return;
        made = createDesk({
          canvas: surface,
          level,
          colors: readColors(node),
          words: wordsRef.current,
          fonts: readFonts(node),
          onRects: (rects) => rectsRef.current(rects),
          onReady: () => {
            if (!done) setOn(true);
          },
          onSlow: () => setSlow(true),
          onLost: () => retry(),
        });
        desk.current = made;
      } catch {
        retry();
        return;
      }
      const current = made;
      if (!current) return;

      const size = () => current.resize(node.clientWidth, node.clientHeight, window.devicePixelRatio || 1);
      size();
      const resize = new ResizeObserver(size);
      resize.observe(node);
      cleanups.push(() => resize.disconnect());

      /* How far the desk has come up the screen: 0 as it enters at the bottom, 1 once it is well in view. */
      let queued = 0;
      const progress = () => {
        queued = 0;
        const box = node.getBoundingClientRect();
        const tall = window.innerHeight || 1;
        current.setProgress((tall - box.top) / (tall * 0.8));
      };
      const onScroll = () => {
        if (!queued) queued = requestAnimationFrame(progress);
      };
      progress();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      cleanups.push(() => {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
        if (queued) cancelAnimationFrame(queued);
      });

      /* Rest while the desk is out of view, or the tab is hidden. */
      let inView = true;
      const rest = () => current.setVisible(inView && document.visibilityState === "visible");
      const seen = new IntersectionObserver((entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
        rest();
      });
      seen.observe(node);
      document.addEventListener("visibilitychange", rest);
      cleanups.push(() => {
        seen.disconnect();
        document.removeEventListener("visibilitychange", rest);
      });
    })();

    return () => {
      done = true;
      window.clearTimeout(again);
      cleanups.forEach((undo) => undo());
      made?.dispose();
      desk.current = null;
      surface.remove();
      rectsRef.current(null);
      setOn(false);
      setSlow(false);
    };
  }, [want, level, attempt, view, host]);

  /* The look and PARTY_MODE: read the colours again. In PARTY_MODE the dot keeps changing, so read it a few times a second. */
  useEffect(() => {
    const node = view.current;
    if (!desk.current || !node) return;
    desk.current.setColors(readColors(node));
    if (!party) return;
    const timer = window.setInterval(() => {
      if (desk.current) desk.current.setColors(readColors(node));
    }, 450);
    return () => window.clearInterval(timer);
  }, [look, party, mode, view]);

  return { mode, desk, slow };
}
