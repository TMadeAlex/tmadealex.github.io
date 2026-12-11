"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, MouseEvent, PointerEvent } from "react";
import {
  ArrowLeftIcon,
  BookOpenTextIcon,
  CameraIcon,
  ChartLineUpIcon,
  ClockIcon,
  DeviceMobileIcon,
  FunctionIcon,
  MicrophoneStageIcon,
  WarningIcon,
  XIcon,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import ChairScene, { SCENE } from "@/components/desk/ChairScene";
import type { DeskKind, DeskRect } from "@/components/desk/DeskGL";
import { useDeskGL } from "@/components/desk/useDeskGL";
import Cite, { Quote, Translation } from "@/components/Cite";
import SessionChart from "@/components/schedule/SessionChart";
import type { SessionWords } from "@/components/schedule/SessionChart";
import DeskClock from "@/components/trading/DeskClock";
import TerminalChart from "@/components/trading/TerminalChart";
import type { Session } from "@/data/schedule";
import type { Figure, StreamName } from "@/data/trading";
import type { Cited, Quote as QuoteData } from "@/data/sources";
import { at } from "@/lib/base";
import { setGraphics } from "@/lib/look";
import { useGraphics, useStill } from "@/lib/use-media";

type Kind = DeskKind;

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

/* In reading order: the three screens, the notebook, then the three that lead elsewhere. */
const SPOTS: Spot[] = [
  { kind: "screen", icon: ChartLineUpIcon, box: [560, 150, 480, 288], tag: [0.5, 0.8], small: [0.95, 0.16, "end"], model: [0.5, 0.86], modelSmall: [0.5, 1.13] },
  { kind: "sessions", icon: ClockIcon, box: [296, 170, 250, 292], tag: [0.06, 0.84, "start"], model: [0.1, 0.88, "start"], modelSmall: [0.04, -0.1, "start"] },
  { kind: "names", icon: FunctionIcon, box: [1098, 112, 206, 388], tag: [0.94, 0.9, "end"], model: [0.5, 0.7], modelSmall: [0.96, -0.06, "end"] },
  { kind: "notebook", icon: BookOpenTextIcon, box: [352, 840, 274, 186], tag: [0.5, 1.04], model: [0.5, 0.98], modelSmall: [0.5, 1.1] },
  { kind: "mic", icon: MicrophoneStageIcon, box: [1036, 344, 72, 166], tag: [0.5, 1.12], model: [1.06, 0.3, "start"], modelSmall: [1, 0.2, "start"] },
  { kind: "camera", icon: CameraIcon, box: [322, 672, 196, 138], tag: [0.5, -0.12], small: [0, -0.12, "start"], model: [0.5, -0.16], modelSmall: [0.2, -0.2, "start"] },
  { kind: "phone", icon: DeviceMobileIcon, box: [1116, 798, 168, 214], tag: [0.5, -0.1], model: [0.5, -0.14], modelSmall: [1, 1.1, "end"] },
];

export interface ChairWords {
  title: string;
  intro: string;
  label: string;
  madeUp: string;
  note: string;
  objects: Record<Kind, { label: string; line: string }>;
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
  links: { mic: string; camera: string; phone: string };
  close: string;
}

/**
 * The chair at the end of the trading page: his desk as it looks from the seat.
 * It is shown two ways, and both are made for this page:
 *
 * - modelled and lit (DeskGL.ts, with the `three` package), where the device
 *   can draw it. It is loaded only when the desk comes near. As the desk comes
 *   up the screen the chair is pulled up to it and the room wakes: the screens,
 *   the strip of light behind the desk, then the key light. The pointer moves
 *   the visitor's head a little;
 * - drawn (ChairScene.tsx), for a device that asks for less motion, saves
 *   data or cannot draw the model. It is also what shows until the model is
 *   ready, and for the moment it takes to build the model again if the browser
 *   takes its drawing away, so the desk is never an empty box.
 *
 * Every object on it is a real button or link, laid over the picture and listed
 * in reading order for a screen reader:
 *
 * - the main screen opens a full-screen workstation (the bar with New York's
 *   time and the visitor's own, the made-up chart, his sessions);
 * - the left screen, the side screen and the notebook open a panel with his
 *   sessions, the names from his streams, or his figures beside the risk note;
 * - the microphone, the camera and the phone lead to his YouTube channel, the
 *   photography page and the contact page.
 *
 * Each window is the browser's own modal dialog: Escape or the back button
 * closes it and puts the keyboard back on the object it came from. It grows out
 * of that object as it opens; for a device that asks for less motion it simply
 * appears. Nothing is kept, and nothing is fetched from anywhere else.
 */
export default function Chair({ words, desk, names, figures, risk, schedule, links, close }: ChairProps) {
  const still = useStill();
  const [open, setOpen] = useState<Kind | null>(null);
  const [pointed, setPointed] = useState<Kind | null>(null);
  const panelRef = useRef<HTMLDialogElement>(null);
  const stationRef = useRef<HTMLDialogElement>(null);
  const spots = useRef<Partial<Record<Kind, HTMLElement | null>>>({});
  const last = useRef<Kind | null>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const glRef = useRef<HTMLDivElement>(null);
  const tagSizes = useRef<{ vw: number; sizes: Record<Kind, [number, number]> } | null>(null);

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
      const rect = rects[kind];
      const w = Math.max(rect.w, 44);
      const h = Math.max(rect.h, 44);
      const x = Math.min(Math.max(rect.x - (w - rect.w) / 2, 0), Math.max(vw - w, 0));
      const y = Math.min(Math.max(rect.y - (h - rect.h) / 2, 0), Math.max(vh - h, 0));
      const at = narrow ? (modelSmall ?? wide) : wide;
      const [tw, th] = tagSizes.current?.sizes[kind] ?? [0, 0];
      const anchor = at[2] === "start" ? 0 : at[2] === "end" ? tw : tw / 2;
      return {
        kind,
        x,
        y,
        w,
        h,
        tw,
        th,
        tx: Math.min(Math.max(x + w * at[0] - anchor, edge), Math.max(vw - tw - edge, edge)),
        ty: Math.min(Math.max(y + h * at[1] - th / 2, edge), Math.max(vh - th - edge, edge)),
      };
    });
    /* No tag covers another: where two meet, the lower one moves down and the upper one up, a few times over. */
    for (let pass = 0; pass < 4; pass += 1) {
      for (let i = 0; i < laid.length; i += 1) {
        for (let j = i + 1; j < laid.length; j += 1) {
          const a = laid[i];
          const b = laid[j];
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
      sessions: schedule.sessions.map(({ short, start, end }) => ({ short, start, end })),
      names: names.map((n) => n.name),
    },
    place,
    level,
  );
  /* The offer, if the desk stays slow: one step less (lighter, then the drawing). "Keep it" puts it away for this visit. */
  const [kept, setKept] = useState<string | null>(null);
  const offer = slow && mode === "on" && kept !== level ? (level === "full" ? "lighter" : "still") : null;
  const point = (kind: Kind | null) => {
    setPointed(kind);
    model.current?.setHover(kind);
  };

  /* The pointer moves the visitor's head a little: a mouse only, never a finger. */
  const onLook = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || !model.current) return;
    const box = event.currentTarget.getBoundingClientRect();
    model.current.setPointer(((event.clientX - box.left) / box.width) * 2 - 1, ((event.clientY - box.top) / box.height) * 2 - 1);
  };

  /* Open the window, then let it grow out of the object it came from. */
  useEffect(() => {
    if (!open) return;
    const dialog = open === "screen" ? stationRef.current : panelRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    if (still) return;
    const from = spots.current[open]?.getBoundingClientRect();
    const card = dialog.querySelector<HTMLElement>(".chair-card");
    if (!from || !card) return;
    const to = card.getBoundingClientRect();
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    const grow =
      open === "screen"
        ? `translate(${dx}px, ${dy}px) scale(${from.width / to.width}, ${from.height / to.height})`
        : `translate(${dx}px, ${dy}px) scale(${Math.min(from.width / to.width, 0.6)})`;
    card.animate([{ transform: grow, opacity: 0.2 }, { transform: "none", opacity: 1 }], {
      duration: open === "screen" ? 560 : 380,
      easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
    });
  }, [open, still]);

  const choose = (kind: Kind) => {
    last.current = kind;
    setOpen(kind);
  };

  /* Closing: the keyboard goes back to the object the window came from. */
  const onClosed = () => {
    setOpen(null);
    const back = last.current ? spots.current[last.current] : null;
    back?.focus({ preventScroll: true });
  };

  const shut = () => {
    panelRef.current?.close();
    stationRef.current?.close();
  };

  /* A click on the dimmed page around a panel closes it. */
  const onPanelClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) shut();
  };

  const shown = pointed ? words.objects[pointed].line : words.note;
  const panel = open && open !== "screen" ? open : null;
  const PanelIcon = panel ? SPOTS.find((s) => s.kind === panel)?.icon : null;

  return (
    <>
      <div
        ref={viewRef}
        className="chair-view"
        role="group"
        aria-label={words.label}
        data-desk={mode}
        onPointerMove={onLook}
        onPointerLeave={() => model.current?.setPointer(null)}
      >
        <div className="chair-canvas">
          <ChairScene brand={desk.brand} madeUp={words.madeUp} sessions={schedule.sessions.map((s) => s.short)} names={names.map((n) => n.name)} />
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
            const inner = (
              <>
                <span className="chair-tag">
                  <span className="chair-tag-dot" aria-hidden="true" />
                  <SpotIcon weight="duotone" aria-hidden="true" className="chair-tag-icon" />
                  <span className="chair-tag-word">{object.label}</span>
                  <span className="sr-only">. {object.line}</span>
                </span>
              </>
            );
            const common = {
              className: `chair-spot chair-spot-${kind}`,
              style,
              onPointerEnter: () => point(kind),
              onPointerLeave: () => point(null),
              onFocus: () => point(kind),
              onBlur: () => point(null),
            };
            const href = kind === "mic" || kind === "camera" || kind === "phone" ? links[kind] : null;
            return (
              <li key={kind}>
                {href ? (
                  <a
                    href={href.startsWith("/") ? at(href) : href}
                    rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                    ref={(node) => {
                      spots.current[kind] = node;
                    }}
                    {...common}
                  >
                    {inner}
                  </a>
                ) : (
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    ref={(node) => {
                      spots.current[kind] = node;
                    }}
                    onClick={() => choose(kind)}
                    {...common}
                  >
                    {inner}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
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
      <p className="chair-line" aria-hidden="true">
        {shown}
      </p>
      <p className="sr-only">{words.note}</p>

      {/* The panels: his sessions, the names from his streams, his figures with the risk note. */}
      <dialog
        ref={panelRef}
        className="chair-panel"
        aria-labelledby="chair-panel-title"
        onClose={onClosed}
        onClick={onPanelClick}
      >
        {panel ? (
          <div className="chair-card">
            <header className="chair-card-head">
              {PanelIcon ? <PanelIcon weight="duotone" aria-hidden="true" className="chair-card-icon" /> : null}
              <h2 id="chair-panel-title" className="chair-card-title">
                {words.objects[panel].label}
              </h2>
              <button type="button" className="chair-round" aria-label={close} onClick={shut}>
                <XIcon weight="bold" aria-hidden="true" />
              </button>
            </header>
            <p className="chair-card-line">{words.objects[panel].line}</p>

            {panel === "sessions" ? (
              <div className="chair-card-body on-dark chair-card-screen">
                <SessionChart sessions={schedule.sessions} days={schedule.days} zone={schedule.zone} words={schedule.words}>
                  <span className="session-posted">“{schedule.posted.text}”</span> <Cite {...schedule.posted} dated />
                  <Translation text={schedule.posted.translation} />
                  <span className="session-check">{schedule.words.check}</span>
                </SessionChart>
              </div>
            ) : null}

            {panel === "names" ? (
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

            {panel === "notebook" ? (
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

            <p className="chair-card-foot">
              <button type="button" className="chair-back" onClick={shut}>
                <ArrowLeftIcon weight="bold" aria-hidden="true" />
                {words.back}
              </button>
            </p>
          </div>
        ) : null}
      </dialog>

      {/* The main screen, full screen: the workstation. */}
      <dialog ref={stationRef} className="chair-station" aria-labelledby="chair-station-title" onClose={onClosed}>
        {open === "screen" ? (
          <div className="chair-card terminal on-dark chair-station-screen">
            <div className="term-bar chair-station-bar">
              <button type="button" className="chair-back chair-back-dark" onClick={shut}>
                <ArrowLeftIcon weight="bold" aria-hidden="true" />
                {words.back}
              </button>
              <h2 id="chair-station-title" className="term-brand">
                {desk.brand}
                <span className="dot" aria-hidden="true" />
              </h2>
              <DeskClock zone={schedule.zone} words={{ eastern: desk.eastern, yours: desk.yours }} />
            </div>
            <div className="chair-station-grid">
              <div className="term-panel chair-station-chart">
                <TerminalChart
                  panelId="chair-chart-panel"
                  sessions={schedule.sessions}
                  words={{
                    chartLabel: desk.chartLabel,
                    illustration: desk.illustration,
                    illustrationLong: desk.illustrationLong,
                    axis: desk.axis,
                    average: desk.average,
                  }}
                />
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
          </div>
        ) : null}
      </dialog>
    </>
  );
}
