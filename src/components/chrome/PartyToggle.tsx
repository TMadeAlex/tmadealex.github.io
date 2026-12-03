"use client";

import type { MouseEvent } from "react";
import { ConfettiIcon } from "@phosphor-icons/react";
import { toggleParty } from "@/components/chrome/Providers";
import { useParty } from "@/lib/use-media";

interface PartyToggleProps {
  /** "PARTY_MODE", the word on the button, the same in both languages. */
  name: string;
  /** What it is, in the page's language, starting with the name: for a screen reader and the tooltip. */
  label: string;
  /** The keyboard shortcut, in the page's language, shown as a hint. */
  hint: string;
}

/** The PARTY_MODE switch: a power user's toy. It says whether it is on, and Shift + P does the same from anywhere. */
export default function PartyToggle({ name, label, hint }: PartyToggleProps) {
  const on = useParty();

  const onClick = (event: MouseEvent<HTMLButtonElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    toggleParty({ x: box.left + box.width / 2, y: box.top + box.height / 2 });
  };

  return (
    <button
      type="button"
      className={on ? "tool-button party-toggle party-toggle-on" : "tool-button party-toggle"}
      onClick={onClick}
      aria-pressed={on}
      aria-label={label}
      aria-keyshortcuts="Shift+P"
      title={`${label} (${hint})`}
    >
      <ConfettiIcon weight="duotone" aria-hidden="true" className="party-icon" />
      <span className="party-word">{name}</span>
      <span className="party-light" aria-hidden="true" />
    </button>
  );
}
