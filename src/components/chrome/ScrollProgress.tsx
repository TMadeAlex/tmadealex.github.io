"use client";

import { useEffect, useState } from "react";
import { ArrowDownIcon, ArrowUpIcon, CaretDoubleDownIcon } from "@phosphor-icons/react";
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import { wantsStill } from "@/lib/look";

interface ScrollProgressProps {
  /** The round button's words ("Back to the top"). */
  label: string;
  /** The other round button's words ("Jump to the bottom"). */
  foot: string;
  /** The cue at the bottom centre while the page is at its top: its word, and what it does. */
  cue: { word: string; label: string };
}

/** Which end of the page this is, if either. */
function endAt(y: number): "top" | "foot" | null {
  if (y < 4) return "top";
  return y > document.documentElement.scrollHeight - window.innerHeight - 4 ? "foot" : null;
}

/**
 * How far down the page someone is: a thin line under the menu with a glowing
 * tip, like price moving along its line, and two round buttons in the corner of
 * a page taller than its window: one back to the top, whose ring fills as they
 * read, and one down to the foot. The one with nowhere to go is dimmed, with
 * aria-disabled and not disabled, so the keyboard keeps its place.
 *
 * While a page is still at its top, a small cue sits at the bottom centre of
 * the screen (a mouse whose wheel rolls, and "Scroll"), saying there is more
 * below. It leaves as soon as the page moves, and pressing it scrolls down.
 */
export default function ScrollProgress({ label, foot, cue }: ScrollProgressProps) {
  const { scrollYProgress, scrollY } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.4 });
  const ring = useTransform(progress, (v) => 113.1 * (1 - v));
  const tip = useTransform(progress, (v) => `${v * 100}%`);
  const [end, setEnd] = useState<"top" | "foot" | null>("top");
  const [atTop, setAtTop] = useState(true);
  const [tall, setTall] = useState(true);

  useMotionValueEvent(scrollY, "change", (y) => {
    setEnd(endAt(y));
    setAtTop(y < 40);
  });

  /* The cue only makes sense on a page taller than the screen. */
  useEffect(() => {
    /* Also whether the page opened part-way down (a link to #risk, or the browser's back button). */
    const measure = () => {
      setTall(document.documentElement.scrollHeight - window.innerHeight > 160);
      setAtTop(window.scrollY < 40);
      setEnd(endAt(window.scrollY));
    };
    const frame = requestAnimationFrame(measure);
    /* A page grows and shrinks as its parts open, and changes when a link is followed: look again when it does. */
    const sized = new ResizeObserver(measure);
    sized.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      sized.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const cued = atTop && tall;

  const down = () => {
    const still = wantsStill();
    window.scrollBy({ top: window.innerHeight * 0.8, behavior: still ? "auto" : "smooth" });
  };

  const toTop = () => {
    const still = wantsStill();
    window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
  };

  const toFoot = () => {
    const still = wantsStill();
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: still ? "auto" : "smooth" });
  };

  return (
    <>
      <div className="scroll-line" aria-hidden="true">
        <motion.span className="scroll-line-fill" style={{ scaleX: progress }} />
        <motion.span className="scroll-line-tip" style={{ left: tip }} />
      </div>
      <div className="scroll-ends" hidden={!tall}>
        <button type="button" className="scroll-top" onClick={toTop} aria-label={label} title={label} aria-disabled={end === "top"}>
          <svg viewBox="0 0 44 44" className="scroll-top-ring" aria-hidden="true">
            <circle cx="22" cy="22" r="18" className="scroll-top-track" />
            <motion.circle cx="22" cy="22" r="18" className="scroll-top-fill" style={{ strokeDashoffset: ring }} />
          </svg>
          <ArrowUpIcon weight="duotone" className="scroll-top-icon" aria-hidden="true" />
        </button>
        <button type="button" className="scroll-top scroll-foot" onClick={toFoot} aria-label={foot} title={foot} aria-disabled={end === "foot"}>
          <ArrowDownIcon weight="duotone" className="scroll-top-icon" aria-hidden="true" />
        </button>
      </div>
      <motion.button
        type="button"
        className="scroll-cue"
        onClick={down}
        aria-label={cue.label}
        initial={false}
        animate={{ opacity: cued ? 1 : 0, y: cued ? 0 : 18 }}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
        style={{ x: "-50%", pointerEvents: cued ? "auto" : "none" }}
        tabIndex={cued ? 0 : -1}
      >
        <span className="scroll-cue-mouse" aria-hidden="true">
          <span className="scroll-cue-wheel" />
        </span>
        <span className="scroll-cue-word" aria-hidden="true">
          {cue.word}
        </span>
        <CaretDoubleDownIcon weight="duotone" className="scroll-cue-caret" aria-hidden="true" />
      </motion.button>
    </>
  );
}
