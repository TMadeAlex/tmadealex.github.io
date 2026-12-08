"use client";

import { useId } from "react";
import { CubeIcon, CubeTransparentIcon, ImageSquareIcon } from "@phosphor-icons/react";
import type { Graphics as GraphicsWords } from "@/data/site";
import { setGraphics } from "@/lib/look";
import type { Graphics } from "@/lib/look";

const LEVELS: { id: Graphics; icon: typeof CubeIcon }[] = [
  { id: "full", icon: CubeIcon },
  { id: "lighter", icon: CubeTransparentIcon },
  { id: "still", icon: ImageSquareIcon },
];

interface GraphicsChoiceProps {
  words: GraphicsWords;
  /** Which level is shown as chosen. */
  value: Graphics;
  /** Called after the choice is kept, with the new level. */
  onChange?: (next: Graphics) => void;
  /** "cards" in the welcome, with a line under each; "row" in the menu, three words side by side. */
  variant: "cards" | "row";
}

/**
 * How much the site draws: full, lighter or still. One group of three radio
 * buttons, in the welcome and in the menu. A choice takes effect at once and is
 * kept in this browser only (look.ts), as the look is.
 */
export default function GraphicsChoice({ words, value, onChange, variant }: GraphicsChoiceProps) {
  const name = useId();
  const choose = (next: Graphics) => {
    setGraphics(next);
    onChange?.(next);
  };
  return (
    <fieldset className={`graphics-choice graphics-${variant}`}>
      <legend className="graphics-legend">{words.heading}</legend>
      <div className="graphics-options">
        {LEVELS.map(({ id, icon: Icon }) => (
          <label key={id} className="graphics-option" data-level={id}>
            <input className="sr-only" type="radio" name={name} checked={value === id} onChange={() => choose(id)} />
            <Icon weight="duotone" aria-hidden="true" className="graphics-icon" />
            <span className="graphics-name">{words[id].name}</span>
            {variant === "cards" ? <span className="graphics-line">{words[id].line}</span> : <span className="sr-only">. {words[id].line}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
