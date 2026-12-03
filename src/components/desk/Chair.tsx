"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, MouseEvent } from "react";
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
import Cite, { Quote, Translation } from "@/components/Cite";
import SessionChart from "@/components/schedule/SessionChart";
import type { SessionWords } from "@/components/schedule/SessionChart";
import DeskClock from "@/components/trading/DeskClock";
import TerminalChart from "@/components/trading/TerminalChart";
import type { Session } from "@/data/schedule";
import type { Figure, StreamName } from "@/data/trading";
import type { Cited, Quote as QuoteData } from "@/data/sources";
import { useStill } from "@/lib/use-media";

type Kind = "screen" | "sessions" | "names" | "notebook" | "mic" | "camera" | "phone";

interface Spot {
  kind: Kind;
  icon: Icon;
  /** The object's place in the drawing: left, top, width and height, in the drawing's own units. */
  box: [number, number, number, number];
  tag: Tag;
  /** On a phone, if the tag sits elsewhere there. */
  small?: Tag;
}

/** Where a tag sits, as a fraction of its object's box (it may sit just outside it), and which of its ends sits there. */
type Tag = [number, number, ("start" | "middle" | "end")?];

const shift = (tag: Tag) => (tag[2] === "start" ? "0%" : tag[2] === "end" ? "-100%" : "-50%");

/* In reading order: the three screens, the notebook, then the three that lead elsewhere. */
const SPOTS: Spot[] = [
  { kind: "screen", icon: ChartLineUpIcon, box: [560, 150, 480, 288], tag: [0.5, 0.8], small: [0.95, 0.16, "end"] },
  { kind: "sessions", icon: ClockIcon, box: [296, 170, 250, 292], tag: [0.06, 0.84, "start"] },
  { kind: "names", icon: FunctionIcon, box: [1098, 112, 206, 388], tag: [0.94, 0.9, "end"] },
  { kind: "notebook", icon: BookOpenTextIcon, box: [352, 840, 274, 186], tag: [0.5, 1.04] },
  { kind: "mic", icon: MicrophoneStageIcon, box: [1036, 344, 72, 166], tag: [0.5, 1.12] },
  { kind: "camera", icon: CameraIcon, box: [322, 672, 196, 138], tag: [0.5, -0.12], small: [0, -0.12, "start"] },
  { kind: "phone", icon: DeviceMobileIcon, box: [1116, 798, 168, 214], tag: [0.5, -0.1] },
];

export interface ChairWords {
  title: string;
  intro: string;
  label: string;
  madeUp: string;
  note: string;
  objects: Record<Kind, { label: string; line: string }>;
  back: string;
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

const pct = (n: number, of: number) => `${(n / of) * 100}%`;

/**
 * The chair at the end of the trading page: his desk as it looks from the seat,
 * drawn for this page (ChairScene.tsx). Every object on it is a real button or
 * link, laid over the drawing and listed in reading order for a screen reader:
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
 * appears. Nothing is kept, and nothing is fetched.
 */
export default function Chair({ words, desk, names, figures, risk, schedule, links, close }: ChairProps) {
  const still = useStill();
  const [open, setOpen] = useState<Kind | null>(null);
  const [pointed, setPointed] = useState<Kind | null>(null);
  const panelRef = useRef<HTMLDialogElement>(null);
  const stationRef = useRef<HTMLDialogElement>(null);
  const spots = useRef<Partial<Record<Kind, HTMLElement | null>>>({});
  const last = useRef<Kind | null>(null);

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
      <div className="chair-view" role="group" aria-label={words.label}>
        <div className="chair-canvas">
          <ChairScene brand={desk.brand} madeUp={words.madeUp} sessions={schedule.sessions.map((s) => s.short)} names={names.map((n) => n.name)} />
          <ul className="chair-spots">
            {SPOTS.map(({ kind, icon: SpotIcon, box, tag, small }) => {
              const [x, y, w, h] = box;
              const style = {
                left: pct(x, SCENE.width),
                top: pct(y, SCENE.height),
                width: pct(w, SCENE.width),
                height: pct(h, SCENE.height),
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
                onPointerEnter: () => setPointed(kind),
                onPointerLeave: () => setPointed(null),
                onFocus: () => setPointed(kind),
                onBlur: () => setPointed(null),
              };
              const href = kind === "mic" || kind === "camera" || kind === "phone" ? links[kind] : null;
              return (
                <li key={kind}>
                  {href ? (
                    <a
                      href={href}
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
      </div>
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
