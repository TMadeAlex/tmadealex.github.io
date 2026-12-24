"use client";

import { HandWavingIcon, ShieldCheckIcon } from "@phosphor-icons/react";
import { openRisk } from "@/components/chrome/RiskWindow";
import SupportLink from "@/components/support/SupportLink";

interface LostWindowsProps {
  /** The Support page, which the first of the three opens without JavaScript. */
  supportHref: string;
  words: { support: string; welcome: string; risk: string };
}

/**
 * The three windows that open from any page, as three buttons on the
 * never-lost page: Support, the welcome of a first visit, and the risk note.
 * Each opens the same window its button in the menu or the status bar opens.
 */
export default function LostWindows({ supportHref, words }: LostWindowsProps) {
  return (
    <ul className="lost-windows">
      <li>
        <SupportLink href={supportHref} label={words.support} className="button button-glass" iconClass="button-icon" />
      </li>
      <li>
        <button type="button" className="button button-glass" onClick={() => window.dispatchEvent(new Event("tmade:arrival"))}>
          <HandWavingIcon weight="duotone" aria-hidden="true" className="button-icon" />
          {words.welcome}
        </button>
      </li>
      <li>
        <button type="button" className="button button-glass" onClick={openRisk}>
          <ShieldCheckIcon weight="duotone" aria-hidden="true" className="button-icon" />
          {words.risk}
        </button>
      </li>
    </ul>
  );
}
