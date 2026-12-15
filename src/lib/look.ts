/*
 * The two looks of the site (night and morning) and PARTY_MODE.
 *
 * Both are marks on the <html> element: data-theme="night" or "morning", and
 * data-party="on". A small script in the page's <head> (lookScript, below) sets
 * them before anything is drawn, from what this browser chose last time or,
 * the first time, from the device's own light or dark setting. So the page
 * never flashes the wrong look while it loads. The red pill (data-pill="red")
 * is kept the same way. It also marks a page under /es/
 * as Spanish (lang="es") from the first moment.
 *
 * How much the site draws is kept the same way (data-graphics): "full", "lighter"
 * or "still", chosen in the welcome or the menu. Until a visitor chooses, the
 * mark is absent and the site draws in full wherever the device can.
 *
 * The choice is kept in this browser only (localStorage). Nothing is sent anywhere. A visitor can ask the site
 * not to remember at all (the cookie in the bar at the foot of every page); a browser's Global Privacy Control
 * signal counts as the same answer. Then nothing below is kept, and nothing is read.
 */

import { base } from "./base";

export type Look = "night" | "morning";

/*
 * Every name this site keeps in the browser's storage. Each one is on the list the cookie's card shows
 * (src/data/remembers.ts), and this file is the only one that touches the storage: scripts/check-remembers.py
 * checks both.
 */
const PREFIX = "tmadealex-";
const LOOK_KEY = "tmadealex-look";
const PARTY_KEY = "tmadealex-party";
const PILL_KEY = "tmadealex-pill";
const GRAPHICS_KEY = "tmadealex-graphics";
/** That the welcome has been shown, as the figure of its round. */
const ARRIVAL_KEY = "tmadealex-arrival";
/**
 * The welcome's round (Christopher, Dec 14, 2026: everyone meets each welcome "once more"). Before, the figure "1"
 * was kept; a visitor with an earlier round is shown the welcome once more, and then it is remembered as before.
 * Raise it to show the welcome to everyone once more again.
 */
const ARRIVAL_ROUND = "2";
/** The visitor's answer, kept only after they ask the site not to remember: the one word "no". */
const REMEMBER_KEY = "tmadealex-remember";

/**
 * How much the site draws, the visitor's choice:
 *   "full"     everything, the modelled desk in full;
 *   "lighter"  the modelled desk drawn lighter, and the cursor's candles and the rain of numbers off;
 *   "still"    drawings in place of the models, and nothing moves by itself (as for a device that asks for less motion).
 */
export type Graphics = "full" | "lighter" | "still";

/** The red pill or the blue pill: how the trading desk's made-up chart and the rain of numbers are coloured. */
export type Pill = "blue" | "red";

/**
 * Runs in <head>, before the page is drawn. Kept small and dependency-free on purpose.
 *
 * It reads what this browser kept, unless the visitor asked the site not to remember (the one word "no" under
 * REMEMBER_KEY) or the browser sends the Global Privacy Control signal. Then it clears every name under the
 * prefix (with the signal, the answer too), marks the page data-remember="no", and reads nothing: the look is
 * the device's own light or dark setting.
 */
export const lookScript = `(function(){var d=document.documentElement;var p=location.pathname.slice(${base.length});if(p==="/es"||p.indexOf("/es/")===0)d.lang="es";var m=window.matchMedia("(prefers-color-scheme: light)").matches?"morning":"night";var g=navigator.globalPrivacyControl===true;if(g)d.dataset.remember="no";try{if(g||localStorage.getItem("${REMEMBER_KEY}")==="no"){d.dataset.remember="no";for(var i=localStorage.length-1;i>=0;i--){var k=localStorage.key(i);if(k&&k.indexOf("${PREFIX}")===0&&(g||k!=="${REMEMBER_KEY}"))localStorage.removeItem(k);}d.dataset.theme=m;return;}var s=localStorage.getItem("${LOOK_KEY}");d.dataset.theme=s==="morning"||s==="night"?s:m;if(localStorage.getItem("${PARTY_KEY}")==="on")d.dataset.party="on";if(localStorage.getItem("${PILL_KEY}")==="red")d.dataset.pill="red";var c=localStorage.getItem("${GRAPHICS_KEY}");if(c==="full"||c==="lighter"||c==="still")d.dataset.graphics=c;}catch(e){d.dataset.theme=g?m:"night";}})();`;

/** False once the visitor has asked the site not to remember, or while the browser sends the Global Privacy Control signal. */
export function mayRemember(): boolean {
  return document.documentElement.dataset.remember !== "no";
}

/** Whether the browser itself sends the Global Privacy Control signal, which this site takes as "do not remember". */
export function sendsSignal(): boolean {
  return (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

/** The one place a choice is kept. Nothing is kept while the page is marked data-remember="no": the choice then lasts for this visit only. */
function remember(key: string, value: string | null) {
  if (!mayRemember()) return;
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    /* A private window may refuse; the choice then lasts for this visit only. */
  }
}

/** Whether the welcome has been shown on this device. null when the site keeps nothing, so it cannot know. */
export function arrivedBefore(): boolean | null {
  if (!mayRemember()) return null;
  try {
    return localStorage.getItem(ARRIVAL_KEY) === ARRIVAL_ROUND;
  } catch {
    return null;
  }
}

/** Keeps that the welcome has been shown, so it does not open by itself again. */
export function rememberArrival() {
  remember(ARRIVAL_KEY, ARRIVAL_ROUND);
}

/**
 * For the card that shows what is kept (Remembers.tsx): the word kept under each name just now, or null where
 * nothing is. The whole answer is null when the browser will not let the site look.
 */
export function keptNow(keys: string[]): Record<string, string | null> | null {
  try {
    return Object.fromEntries(keys.map((key) => [key, localStorage.getItem(key)]));
  } catch {
    return null;
  }
}

/**
 * "Do not remember": clears every name under the prefix, listed or not, and keeps only the answer. With the
 * browser's signal not even the answer is kept. From then on nothing is kept (remember, above).
 */
export function askNotToRemember() {
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && key.startsWith(PREFIX)) localStorage.removeItem(key);
    }
    if (!sendsSignal()) localStorage.setItem(REMEMBER_KEY, "no");
  } catch {
    /* A browser that keeps nothing has nothing to clear. */
  }
  document.documentElement.dataset.remember = "no";
}

/** The way back: the answer is removed, and the choices are kept again as they stand now. Not while the browser sends its signal. */
export function rememberAgain() {
  if (sendsSignal()) return;
  const d = document.documentElement;
  try {
    localStorage.removeItem(REMEMBER_KEY);
  } catch {
    /* Nothing was kept, so there is nothing to remove. */
  }
  delete d.dataset.remember;
  remember(LOOK_KEY, readLook());
  remember(PARTY_KEY, readParty() ? "on" : null);
  remember(PILL_KEY, readPill() === "red" ? "red" : null);
  if (graphicsChosen()) remember(GRAPHICS_KEY, readGraphics());
  rememberArrival();
}

export function readLook(): Look {
  return document.documentElement.dataset.theme === "morning" ? "morning" : "night";
}

export function readParty(): boolean {
  return document.documentElement.dataset.party === "on";
}

/** Changes the look. Where the browser can, the new look opens like a camera's iris from the point given. */
export function setLook(next: Look, from?: { x: number; y: number }) {
  const apply = () => {
    document.documentElement.dataset.theme = next;
    remember(LOOK_KEY, next);
  };
  const still = wantsStill();
  const doc = document as Document & { startViewTransition?: (update: () => void) => unknown };
  if (still || typeof doc.startViewTransition !== "function") {
    apply();
    return;
  }
  const root = document.documentElement.style;
  root.setProperty("--iris-x", `${from?.x ?? window.innerWidth - 40}px`);
  root.setProperty("--iris-y", `${from?.y ?? 32}px`);
  doc.startViewTransition(apply);
}

export function setParty(on: boolean) {
  if (on) document.documentElement.dataset.party = "on";
  else delete document.documentElement.dataset.party;
  remember(PARTY_KEY, on ? "on" : null);
}

export function readPill(): Pill {
  return document.documentElement.dataset.pill === "red" ? "red" : "blue";
}

export function setPill(pill: Pill) {
  if (pill === "red") document.documentElement.dataset.pill = "red";
  else delete document.documentElement.dataset.pill;
  remember(PILL_KEY, pill === "red" ? "red" : null);
}

/** How much the site draws: what this visitor chose, or "full" until they choose. */
export function readGraphics(): Graphics {
  const g = document.documentElement.dataset.graphics;
  return g === "lighter" || g === "still" ? g : "full";
}

/** Whether this visitor has chosen how much the site draws (in the welcome or the menu). */
export function graphicsChosen(): boolean {
  return Boolean(document.documentElement.dataset.graphics);
}

export function setGraphics(next: Graphics) {
  document.documentElement.dataset.graphics = next;
  remember(GRAPHICS_KEY, next);
}

/**
 * What the welcome suggests before a visitor chooses: "full" where the device can draw the models, and "still"
 * for a device that asks for less motion, saves data, or cannot draw them.
 */
export function suggestedGraphics(): Graphics {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "still";
  if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return "still";
  try {
    const probe = document.createElement("canvas").getContext("webgl2");
    if (!probe) return "still";
    probe.getExtension("WEBGL_lose_context")?.loseContext();
    return "full";
  } catch {
    return "still";
  }
}

/** True when nothing should move by itself: the device asks for less motion, or the visitor chose "still". */
export function wantsStill(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches || readGraphics() === "still";
}

/** For useSyncExternalStore: calls back whenever the look, PARTY_MODE, the pill or the graphics change. */
export function subscribeLook(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-party", "data-pill", "data-graphics", "data-remember"] });
  return () => observer.disconnect();
}
