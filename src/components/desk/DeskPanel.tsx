"use client";

import { useEffect, useRef } from "react";
import type { MouseEvent, ReactNode } from "react";
import { ArrowLeftIcon, ArrowUpRightIcon, SignOutIcon, XIcon } from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";

/** Where an object leads, when it leads away from the desk: the address, what is there, and whether it is another website. */
export interface Leave {
  href: string;
  where: string;
  web: boolean;
}

export interface DeskPanelWords {
  close: string;
  back: string;
  leave: { line: string; page: string; web: string; go: string; stay: string };
}

interface DeskPanelProps {
  /** Which object opened it; null while it is shut. */
  open: string | null;
  /** "station": the replay full screen. "card": everything else. */
  variant: "card" | "station";
  title: string;
  line: string;
  icon?: Icon | null;
  /** Set for an object that leads away: the panel then says where, and offers Go and Stay. */
  leave?: Leave | null;
  words: DeskPanelWords;
  /** The object it opened from, so the panel can grow out of it. */
  from: () => HTMLElement | null;
  still: boolean;
  onClosed: () => void;
  /** The station's own bar, in place of the card's head. */
  bar?: ReactNode;
  children?: ReactNode;
  /** The name its title and line are known by. Two panels open at once (a card, and the way out over it) each need their own. */
  id?: string;
  /** A small line straight under the title: a friend's handle. */
  sub?: ReactNode;
}

/**
 * The one panel every object on the desk opens, in the desk's own style. For
 * the screens and the notebook it holds what they show (his sessions, the names
 * from his streams, his figures with the risk note, the replay full screen).
 * For the three that lead elsewhere (the microphone, the camera, the phone) it
 * comes first and says so: where the object leads, and that the visitor is
 * leaving the desk, with "Go" (a real link) and "Stay".
 *
 * It is the browser's own modal dialog: Tab stays inside, Escape or Stay closes
 * it, and closing it puts the keyboard back on the object it came from. It grows
 * out of that object as it opens; for a device that asks for less motion it
 * simply appears.
 */
export default function DeskPanel({ open, variant, title, line, icon: PanelIcon, leave, words, from, still, onClosed, bar, children, id = "chair-panel", sub }: DeskPanelProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const goRef = useRef<HTMLAnchorElement>(null);
  const fromRef = useRef(from);
  useEffect(() => {
    fromRef.current = from;
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog || dialog.open) return;
    dialog.showModal();
    /* Leaving: the keyboard starts on Go, so Enter goes and Escape stays. */
    goRef.current?.focus();
    if (still) return;
    const origin = fromRef.current()?.getBoundingClientRect();
    const card = dialog.querySelector<HTMLElement>(".chair-card");
    if (!origin || !card) return;
    const to = card.getBoundingClientRect();
    const dx = origin.left + origin.width / 2 - (to.left + to.width / 2);
    const dy = origin.top + origin.height / 2 - (to.top + to.height / 2);
    const grow =
      variant === "station"
        ? `translate(${dx}px, ${dy}px) scale(${origin.width / to.width}, ${origin.height / to.height})`
        : `translate(${dx}px, ${dy}px) scale(${Math.min(origin.width / to.width, 0.6)})`;
    card.animate([{ transform: grow, opacity: 0.2 }, { transform: "none", opacity: 1 }], {
      duration: variant === "station" ? 560 : 380,
      easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
    });
  }, [open, still, variant]);

  const shut = () => dialogRef.current?.close();

  /* A click on the dimmed page around a card closes it. */
  const onClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (variant === "card" && event.target === event.currentTarget) shut();
  };

  const station = variant === "station";

  return (
    <dialog
      ref={dialogRef}
      className={station ? "chair-station" : leave ? "chair-panel chair-panel-leave" : "chair-panel"}
      aria-labelledby={`${id}-title`}
      aria-describedby={leave ? `${id}-line` : undefined}
      onClose={onClosed}
      onClick={onClick}
    >
      {open ? (
        <div className={station ? "chair-card terminal on-dark chair-station-screen" : "chair-card"}>
          {station ? (
            <div className="term-bar chair-station-bar">
              <button type="button" className="chair-back chair-back-dark" onClick={shut}>
                <ArrowLeftIcon weight="bold" aria-hidden="true" />
                {words.back}
              </button>
              <h2 id={`${id}-title`} className="term-brand">
                {title}
                <span className="dot" aria-hidden="true" />
              </h2>
              {bar}
            </div>
          ) : (
            <header className="chair-card-head">
              {PanelIcon ? <PanelIcon weight="duotone" aria-hidden="true" className="chair-card-icon" /> : null}
              <h2 id={`${id}-title`} className="chair-card-title">
                {title}
              </h2>
              <button type="button" className="chair-round" aria-label={words.close} onClick={shut}>
                <XIcon weight="bold" aria-hidden="true" />
              </button>
            </header>
          )}

          {sub && !station ? <p className="chair-card-sub">{sub}</p> : null}
          {leave ? (
            <div className="chair-leave">
              <p id={`${id}-line`} className="chair-leave-line">
                <SignOutIcon weight="duotone" aria-hidden="true" className="chair-leave-icon" />
                <span>
                  {words.leave.line} {leave.web ? words.leave.web : words.leave.page} <strong>{leave.where}</strong>
                </span>
              </p>
              <div className="chair-leave-buttons">
                <a ref={goRef} className="chair-leave-go" href={leave.href} rel={leave.web ? "noopener noreferrer" : undefined}>
                  {words.leave.go}
                  {leave.web ? <ArrowUpRightIcon weight="bold" aria-hidden="true" /> : null}
                </a>
                <button type="button" className="chair-leave-stay" onClick={shut}>
                  {words.leave.stay}
                </button>
              </div>
            </div>
          ) : (
            <>
              {station ? null : <p className="chair-card-line">{line}</p>}
              {children}
              {station ? null : (
                <p className="chair-card-foot">
                  <button type="button" className="chair-back" onClick={shut}>
                    <ArrowLeftIcon weight="bold" aria-hidden="true" />
                    {words.back}
                  </button>
                </p>
              )}
            </>
          )}
        </div>
      ) : null}
    </dialog>
  );
}
