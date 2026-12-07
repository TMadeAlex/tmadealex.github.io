"use client";

import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import type { DeskColors, DeskGL, DeskKind, DeskRect } from "@/components/desk/DeskGL";
import { useLook, useParty, useStill } from "@/lib/use-media";

/**
 * Which picture of the desk the visitor sees:
 *   "still"   the drawing (ChairScene.tsx), and nothing more is loaded. For less
 *             motion, a data saver, no WebGL, or when the 3D desk gave up;
 *   "waiting" the drawing, while the 3D desk could still be loaded;
 *   "loading" the drawing, while the 3D desk loads and draws its first picture;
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

/**
 * The 3D desk: loaded only when the desk comes near, only where the device can
 * draw it, and never for a device that asks for less motion or saves data. Its
 * picture follows the look and PARTY_MODE, rests while the desk is out of view,
 * and hands back where each object is (onRects), so the buttons sit on them. If
 * frames are slow or the context is lost, it gives up and the drawing stays.
 */
export function useDeskGL(
  view: RefObject<HTMLDivElement | null>,
  canvas: RefObject<HTMLCanvasElement | null>,
  words: DeskWords,
  onRects: (rects: Record<DeskKind, DeskRect> | null) => void,
) {
  const still = useStill();
  const look = useLook();
  const party = useParty();
  /* How far the 3D desk has come; "gone" once it has given up, or was never possible here. */
  const [stage, setStage] = useState<"waiting" | "loading" | "on" | "gone">("waiting");
  const mode: DeskMode = still || stage === "gone" ? "still" : stage;
  const desk = useRef<DeskGL | null>(null);
  const wordsRef = useRef(words);
  const rectsRef = useRef(onRects);

  useEffect(() => {
    wordsRef.current = words;
    rectsRef.current = onRects;
  });

  /* Less motion: the drawing, always. Otherwise wait for the desk to come near, then see whether it can be drawn here. */
  useEffect(() => {
    const node = view.current;
    if (still || !node) return;
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        near.disconnect();
        const able = canDraw();
        setStage((current) => (current === "waiting" ? (able ? "loading" : "gone") : current));
      },
      { rootMargin: "900px 0px" },
    );
    near.observe(node);
    return () => near.disconnect();
  }, [still, view]);

  const live = mode === "loading" || mode === "on";

  /* Load the module, wait for the page's faces, and draw. */
  useEffect(() => {
    if (!live) return;
    const node = view.current;
    const surface = canvas.current;
    if (!node || !surface) return;
    let gone = false;
    let made: DeskGL | null = null;
    const cleanups: (() => void)[] = [];

    const giveUp = () => {
      if (gone) return;
      gone = true;
      made?.dispose();
      made = null;
      desk.current = null;
      rectsRef.current(null);
      setStage("gone");
    };

    (async () => {
      try {
        const [{ createDesk }] = await Promise.all([import("@/components/desk/DeskGL"), document.fonts?.ready]);
        if (gone) return;
        made = createDesk({
          canvas: surface,
          colors: readColors(node),
          words: wordsRef.current,
          fonts: readFonts(node),
          onRects: (rects) => rectsRef.current(rects),
          onReady: () => {
            if (!gone) setStage("on");
          },
          onFail: () => giveUp(),
        });
        desk.current = made;
      } catch {
        giveUp();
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
      gone = true;
      cleanups.forEach((undo) => undo());
      made?.dispose();
      desk.current = null;
      rectsRef.current(null);
      /* Less motion was asked for while the desk was up: if it is allowed again, the desk loads again. */
      setStage((current) => (current === "gone" ? current : "waiting"));
    };
  }, [live, view, canvas]);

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

  return { mode, desk };
}
