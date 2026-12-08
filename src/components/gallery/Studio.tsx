"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent, WheelEvent } from "react";
import { CaretLeftIcon, CaretRightIcon, LampPendantIcon, MagnifyingGlassPlusIcon, XIcon } from "@phosphor-icons/react";
import type { GalleryItem } from "@/data/gallery";
import { Gloss } from "@/components/Cite";
import Lightbox from "@/components/lightbox/Lightbox";
import type { LightboxWords } from "@/components/lightbox/Lightbox";
import { useStill } from "@/lib/use-media";

/** The studio's words, from photography.studio in src/data, and the byline over its title. */
export interface StudioWords {
  view: string;
  sheet: string;
  room: string;
  line: string;
  title: string;
  hint: string;
  turnLeft: string;
  turnRight: string;
  closer: string;
  lightsDown: string;
  leave: string;
  byline: string;
}

interface StudioProps {
  items: GalleryItem[];
  words: StudioWords;
  lightbox: LightboxWords;
}

/** The frame a picture hangs in when gallery.ts does not give its width and height. */
const FALLBACK = 4 / 5;
/** How many prints either side of the one in front are drawn (and so loaded). */
const NEAR = 2;

interface Room {
  /** The wall's radius, the eye's distance behind the middle of the room, and the perspective, in pixels. */
  radius: number;
  eye: number;
  perspective: number;
  /** The largest a print may be, seen from the middle: its width, and its height. */
  printW: number;
  printH: number;
  /** One bay of wall, and the height of the wall. */
  bay: number;
  wallH: number;
  /** From the floor up: to the eye, to the middle of a print, and to the rail the lamps hang from. */
  floor: number;
  lift: number;
  rail: number;
  /** How far one bay moves across the screen, for a drag. */
  stride: number;
}

/** The studio's size, worked out from the size of the screen it is seen on. */
function measure(width: number, height: number, count: number): Room {
  const step = (2 * Math.PI) / count;
  const phone = width < 640;
  /* A landscape print takes over a third of a wide screen, two thirds of a phone's. */
  const printW = phone ? width * 0.7 : Math.min(width * 0.38, 640);
  const printH = phone ? height * 0.5 : height * 0.62;
  /* Each bay of wall is a little wider than the widest print, so prints never touch. */
  const bay = printW / (phone ? 0.86 : 0.8);
  /* The wall is a ring of flat bays: each one's middle is this far from the middle of the room. */
  const radius = bay / (2 * Math.tan(step / 2));
  /* The eye stands behind the middle of the room, so the wall can be seen curving away on both sides. */
  const eye = radius * (phone ? 0.45 : 0.7);
  return {
    radius,
    eye,
    perspective: radius + eye,
    printW,
    printH,
    /* A hair narrower than the ring allows, so no two bays cut into each other (a browser draws that badly): the hair is the seam. */
    bay: bay - 1.5,
    wallH: height * 1.7,
    floor: height * (phone ? 0.3 : 0.36),
    lift: height * 0.03,
    rail: height * (phone ? 0.3 : 0.36) + height * 0.03 + printH / 2 + height * (phone ? 0.06 : 0.07),
    stride: Math.max(bay * 0.9, 120),
  };
}

/**
 * The softbox: the studio's main light, hanging at the upper left on its arm, turned a little towards the visitor
 * so its lit face shows. Drawn here, in the stylesheet's colours; "Lights down" turns its face dark.
 */
function Softbox() {
  return (
    <svg className="studio-softbox" viewBox="0 0 260 240" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="studio-softbox-face" cx="0.56" cy="0.5" r="0.62">
          <stop offset="0" className="studio-softbox-stop-hot" />
          <stop offset="1" className="studio-softbox-stop-edge" />
        </radialGradient>
        <filter id="studio-softbox-blur" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
      </defs>
      <polygon points="88,28 234,60 224,214 96,170" className="studio-softbox-glow" filter="url(#studio-softbox-blur)" />
      {/* The arm it hangs from, and the lamp head at its back. */}
      <path d="M 26 96 L -30 -20" className="studio-softbox-arm" />
      <rect x="2" y="80" width="40" height="42" rx="9" className="studio-softbox-head" />
      {/* The cloth sides, running back from the face to the head. */}
      <polygon points="88,28 96,170 40,120 36,84" className="studio-softbox-side" />
      <polygon points="88,28 234,60 60,66 36,84" className="studio-softbox-top" />
      {/* The face: dark when off, and the lit cloth over it when on. */}
      <polygon points="88,28 234,60 224,214 96,170" className="studio-softbox-off" />
      <polygon points="88,28 234,60 224,214 96,170" fill="url(#studio-softbox-face)" className="studio-softbox-lit" />
      <polygon points="88,28 234,60 224,214 96,170" className="studio-softbox-rim" />
    </svg>
  );
}

/** The shortest way round the ring from `from` to `to`, in bays: negative to the left. */
function offset(to: number, from: number, count: number) {
  let d = (to - from) % count;
  if (d > count / 2) d -= count;
  if (d < -count / 2) d += count;
  return d;
}

const wrap = (n: number, count: number) => ((n % count) + count) % count;

/**
 * His personal work, a second way: the photographs hang round the curved wall
 * of a photo studio, and the visitor stands in the middle and turns. Drawn with
 * the browser's own 3D for web pages (no WebGL, nothing else loaded). Each bay
 * of wall is placed on its own, not inside one shared 3D space: from inside a
 * round room no bay ever hides another, so none needs sorting, and browsers
 * draw bays that share one 3D space and meet at their edges unreliably.
 *
 * - The switch above the contact sheet opens it as a full-screen window (the
 *   browser's own modal dialog); Escape, the close button or "Contact sheet"
 *   closes it, and the keyboard goes back to the switch.
 * - Turn with the left and right arrow keys (Home and End for the first and
 *   last), a drag or a swipe, a sideways swipe on a trackpad, or the two
 *   buttons. A click on a print at the side turns to it.
 * - The room is lit the way a photographer lights one. With the lights up, a
 *   softbox hangs at the upper left, beside the visitor: its light pools on
 *   the wall in front and falls away to the sides, every print's shadow falls
 *   down and to the right, and a soft sheen crosses a print as it turns past.
 *   The print in front also has its own small lamp on the rail above it, the
 *   cyan dot of his wordmark. "Lights down" (a switch: pressed is down) turns
 *   the softbox off: the room goes dark and that lamp alone lights the print
 *   in front, its light pooling on the wall round it and on the floor below.
 * - All of the light is drawn by the stylesheet (photo.css): the wall and the
 *   rail are one layer, the light and the dark lie over them in the visitor's
 *   own frame, and the prints hang in a layer above, so no light is ever laid
 *   over one of his photographs but a faint sheen.
 * - Enter, "Look closer" or a click on the print in front opens the picture
 *   viewer (Lightbox.tsx); stepping there turns the room to match.
 * - Each turn is read out to a screen reader: the count, the title, the place.
 * - Only the print in front and two either side are loaded at first; a print
 *   once loaded stays, so turning back does not fetch it again.
 * - For a device that asks for less motion the room stands still: each turn
 *   and each change of light is a cut, and a drag turns one print at a time.
 */
export default function Studio({ items, words, lightbox }: StudioProps) {
  const count = items.length;
  const still = useStill();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const press = useRef<{ x: number; y: number; id: number; moved: boolean } | null>(null);
  const wheel = useRef({ sum: 0, at: 0 });

  const [open, setOpen] = useState(false);
  /* Where the visitor faces: a whole number that keeps counting past the last print, so the room turns the short way round. */
  const [pos, setPos] = useState(0);
  const [drag, setDrag] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [entering, setEntering] = useState(false);
  const [lightsDown, setLightsDown] = useState(false);
  const [closer, setCloser] = useState<number | null>(null);
  const [room, setRoom] = useState<Room | null>(null);
  /* How far round the room the visitor has turned either way: the prints in that reach (and two beyond) are loaded, and stay. */
  const [reach, setReach] = useState({ lo: 0, hi: 0 });
  const [announcement, setAnnouncement] = useState("");

  const current = wrap(pos, count);
  const facing = pos + drag;

  const countOf = useCallback(
    (n: number) => lightbox.pictureCount.replace("{n}", String(n + 1)).replace("{total}", String(count)),
    [lightbox.pictureCount, count],
  );

  /* The browser's own modal dialog, opened and closed with the state. */
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      /* The keyboard starts on the room itself, so the arrows and Enter work at once. */
      stageRef.current?.focus({ preventScroll: true });
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  /* The room's size follows the screen's. */
  useEffect(() => {
    const stage = stageRef.current;
    if (!open || !stage) return;
    const size = () => setRoom(measure(stage.clientWidth, stage.clientHeight, count));
    size();
    const observer = new ResizeObserver(size);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [open, count]);

  /* Stepping in: the room turns once into place as it opens, unless the device asks for less motion. */
  useEffect(() => {
    if (!entering || !room) return;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setEntering(false));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [entering, room]);

  const widen = useCallback((at: number) => {
    setReach((r) => (at < r.lo ? { ...r, lo: Math.floor(at) } : at > r.hi ? { ...r, hi: Math.ceil(at) } : r));
  }, []);

  /* Whether a print has come near enough to be loaded. */
  const loaded = (index: number) => {
    const span = reach.hi - reach.lo + 2 * NEAR;
    return span + 1 >= count || wrap(index - (reach.lo - NEAR), count) <= span;
  };

  const announce = useCallback(
    (index: number) => {
      const item = items[index];
      setAnnouncement(
        [`${countOf(index)}: ${item.title}.`, item.caption ?? "", item.gloss ? `(${item.gloss})` : ""].join(" ").trim(),
      );
    },
    [items, countOf],
  );

  const turnTo = useCallback(
    (next: number) => {
      setPos(next);
      widen(next);
      announce(wrap(next, count));
    },
    [announce, count, widen],
  );

  const turn = (delta: number) => turnTo(pos + delta);

  const enter = () => {
    setPos(0);
    setReach({ lo: 0, hi: 0 });
    setDrag(0);
    setLightsDown(false);
    setEntering(!still);
    setAnnouncement("");
    setOpen(true);
  };

  const leave = () => {
    setOpen(false);
    setCloser(null);
    openerRef.current?.focus();
  };

  const lookCloser = (index = current) => {
    setCloser(index);
  };

  /* Closing the viewer: the room turns to the last picture shown there, and the keyboard comes back to the room. */
  const closeViewer = () => {
    if (closer !== null) {
      const next = pos + offset(closer, current, count);
      setPos(next);
      widen(next);
    }
    setCloser(null);
    stageRef.current?.focus({ preventScroll: true });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (closer !== null) return;
    const key = event.key;
    if (key === "ArrowLeft") turn(-1);
    else if (key === "ArrowRight") turn(1);
    else if (key === "Home") turnTo(pos + offset(0, current, count));
    else if (key === "End") turnTo(pos + offset(count - 1, current, count));
    else if ((key === "Enter" || key === " ") && event.target === stageRef.current) lookCloser();
    else return;
    event.preventDefault();
  };

  /* A drag, or a swipe on a touch screen. A press that hardly moves is a click on whatever is under it. */
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !room) return;
    press.current = { x: event.clientX, y: event.clientY, id: event.pointerId, moved: false };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = press.current;
    if (!start || start.id !== event.pointerId || !room) return;
    const dx = event.clientX - start.x;
    if (!start.moved && Math.abs(dx) > 6) {
      start.moved = true;
      setDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (start.moved && !still) {
      setDrag(-dx / room.stride);
      widen(pos - dx / room.stride);
    }
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = press.current;
    press.current = null;
    if (!start || start.id !== event.pointerId || !room) return;
    setDragging(false);
    if (start.moved) {
      const dx = event.clientX - start.x;
      /* A drag turns as far as it went; a short flick still turns one print. */
      const flick = Math.abs(dx) > 40 ? -Math.sign(dx) : 0;
      const steps = still ? flick : Math.round(-dx / room.stride) || flick;
      setDrag(0);
      if (steps !== 0) turnTo(pos + steps);
      return;
    }
    /* A click: on the print in front, look closer; on another print, turn to it. */
    const print = (event.target as HTMLElement).closest<HTMLElement>("[data-print]");
    if (!print) return;
    const index = Number(print.dataset.print);
    const d = offset(index, current, count);
    if (d === 0) lookCloser(index);
    else turnTo(pos + d);
  };

  const onPointerCancel = () => {
    press.current = null;
    setDragging(false);
    setDrag(0);
  };

  /* A sideways swipe on a trackpad turns one print at a time. An up-and-down scroll does nothing here. */
  const onWheel = (event: WheelEvent<HTMLDivElement>) => {
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    const now = performance.now();
    const w = wheel.current;
    if (now - w.at > 400) w.sum = 0;
    w.sum += event.deltaX;
    if (Math.abs(w.sum) > 70 && now - w.at > 350) {
      turn(Math.sign(w.sum));
      w.sum = 0;
      w.at = now;
    }
  };

  if (count === 0) return null;

  const item = items[current];
  const step = 360 / count;
  const turning = entering ? facing - 0.75 : facing;

  /* Each bay of the wall: how far round it is from where the visitor faces, whether it is drawn, and where it stands. */
  const bays = room
    ? items.map((entry, i) => {
        const d = offset(i, facing, count);
        /* A bay is drawn only while all of it is in front of the eye. */
        const angle = (Math.abs(d) * step * Math.PI) / 180;
        const reachZ = room.radius * (1 - Math.cos(angle)) + (room.bay / 2) * Math.sin(Math.min(angle, Math.PI / 2));
        return {
          entry,
          i,
          d,
          near: Math.abs(d) <= NEAR + 0.6 && reachZ < room.perspective * 0.9,
          lit: i === current && !dragging,
          transform: `translateZ(${room.radius}px) rotateY(${(turning - i) * step}deg) translateZ(${-room.radius}px)`,
        };
      })
    : [];

  const stageStyle = room
    ? ({
        "--perspective": `${room.perspective}px`,
        "--radius": `${room.radius}px`,
        "--bay": `${room.bay}px`,
        "--wall-h": `${room.wallH}px`,
        "--print-w": `${room.printW}px`,
        "--print-h": `${room.printH}px`,
        "--floor": `${room.floor}px`,
        "--lift": `${room.lift}px`,
        "--rail": `${room.rail}px`,
        "--eye": `${room.eye}px`,
      } as CSSProperties)
    : undefined;

  return (
    <>
      <div className="view-switch-row">
        <div className="view-switch" role="group" aria-label={words.view}>
          <button type="button" className="view-switch-side" aria-pressed="true">
            {words.sheet}
          </button>
          <button
            ref={openerRef}
            type="button"
            className="view-switch-side"
            aria-pressed="false"
            aria-haspopup="dialog"
            onClick={enter}
          >
            <span className="view-switch-dot" aria-hidden="true" />
            {words.room}
          </button>
        </div>
        <p className="view-switch-line">{words.line}</p>
      </div>

      <dialog
        ref={dialogRef}
        className="studio"
        data-lights={lightsDown ? "down" : "up"}
        data-dragging={dragging ? "true" : undefined}
        aria-labelledby="studio-title"
        aria-describedby="studio-hint"
        onClose={leave}
        onKeyDown={onKeyDown}
      >
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </p>

        {open ? (
          <div className="studio-frame">
            <header className="studio-top">
              <div className="studio-name">
                <p className="studio-byline">{words.byline}</p>
                <h2 id="studio-title" className="studio-title">
                  {words.title}
                  <span className="dot" aria-hidden="true" />
                </h2>
              </div>
              <div className="studio-tools">
                <div className="view-switch view-switch-small" role="group" aria-label={words.view}>
                  <button type="button" className="view-switch-side" aria-pressed="false" onClick={leave}>
                    {words.sheet}
                  </button>
                  <button type="button" className="view-switch-side" aria-pressed="true">
                    <span className="view-switch-dot" aria-hidden="true" />
                    {words.room}
                  </button>
                </div>
                <button
                  type="button"
                  className="studio-lights"
                  aria-pressed={lightsDown}
                  onClick={() => setLightsDown((down) => !down)}
                >
                  <LampPendantIcon weight="duotone" aria-hidden="true" />
                  <span>{words.lightsDown}</span>
                </button>
                <button type="button" className="studio-round studio-close" aria-label={words.leave} onClick={leave}>
                  <XIcon weight="bold" aria-hidden="true" />
                </button>
              </div>
            </header>

            <div
              ref={stageRef}
              className="studio-stage"
              tabIndex={0}
              aria-label={`${words.title}. ${countOf(current)}: ${item.title}${item.gloss ? ` (${item.gloss})` : ""}`}
              style={stageStyle}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerCancel}
              onWheel={onWheel}
            >
              <div className="studio-floor" aria-hidden="true">
                <span className="studio-mark" />
              </div>
              {room ? (
                <div className="studio-room" aria-hidden="true">
                  {/* The wall and the rail, bay by bay. */}
                  {bays.map(({ entry, near, transform }) => (
                    <div key={`wall-${entry.id}`} className="studio-bay" data-near={near ? "true" : undefined} style={{ transform }}>
                      <span className="studio-wall" />
                      <span className="studio-rail" />
                    </div>
                  ))}
                  {/* The light, in the visitor's own frame: the softbox's pool and its falling away, then the dark of "Lights down". */}
                  <div className="studio-key" />
                  <div className="studio-dark" />
                  {/* The lamp's light, where it reaches the floor under the print in front. */}
                  {dragging ? null : <div className="studio-spill" />}
                  {/* The prints, above the light: each with its lamp, its shadow, its sheen and its label. */}
                  {bays.map(({ entry, i, d, near, lit, transform }) => (
                    <div
                      key={`print-${entry.id}`}
                      className="studio-bay"
                      data-lit={lit ? "true" : undefined}
                      data-near={near ? "true" : undefined}
                      style={
                        {
                          transform,
                          "--ratio": entry.width && entry.height ? entry.width / entry.height : FALLBACK,
                          "--turn": Math.max(-2, Math.min(2, d)).toFixed(3),
                          "--away": Math.min(Math.abs(d), 2).toFixed(3),
                        } as CSSProperties
                      }
                    >
                      {lit ? (
                        <>
                          <span className="studio-beam" />
                          <span className="studio-pool" />
                        </>
                      ) : null}
                      <span className="studio-lamp" />
                      <span className="studio-print" data-print={i}>
                        {loaded(i) ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={entry.thumb ?? entry.src}
                            alt=""
                            width={entry.width}
                            height={entry.height}
                            decoding="async"
                            draggable={false}
                          />
                        ) : null}
                        <span className="studio-sheen" />
                        <span className="studio-shade" />
                        <span className="studio-label">
                          <span className="studio-label-n">{String(i + 1).padStart(2, "0")}</span>
                          <span className="studio-label-title">{entry.title}</span>
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}
              <Softbox />
            </div>

            <footer className="studio-foot">
              <button type="button" className="studio-round studio-turn" aria-label={words.turnLeft} onClick={() => turn(-1)}>
                <CaretLeftIcon weight="bold" aria-hidden="true" />
              </button>
              <div className="studio-caption">
                <p className="studio-count">{countOf(current)}</p>
                <p className="studio-caption-title">{item.title}</p>
                <p className="studio-caption-place">
                  {item.caption ? <span>{item.caption}</span> : null}
                  {item.credit ? (
                    <a href={item.credit.href} rel="noopener noreferrer" className="studio-credit">
                      {item.credit.text}
                    </a>
                  ) : null}
                </p>
                <Gloss text={item.gloss} />
              </div>
              <button type="button" className="studio-closer" onClick={() => lookCloser()}>
                <MagnifyingGlassPlusIcon weight="duotone" aria-hidden="true" />
                <span>{words.closer}</span>
              </button>
              <button type="button" className="studio-round studio-turn" aria-label={words.turnRight} onClick={() => turn(1)}>
                <CaretRightIcon weight="bold" aria-hidden="true" />
              </button>
              <p id="studio-hint" className="studio-hint">
                {words.hint}
              </p>
            </footer>
          </div>
        ) : null}
      </dialog>

      <Lightbox items={items} index={closer} words={lightbox} onClose={closeViewer} onGoTo={setCloser} />
    </>
  );
}
