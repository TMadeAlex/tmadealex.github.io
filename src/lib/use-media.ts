"use client";

import { useSyncExternalStore } from "react";
import { readGraphics, readLook, readParty, readPill, subscribeLook } from "@/lib/look";

/** Whether a media query matches, kept up to date. False before the page reaches the browser. */
export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** How much the site draws (see look.ts), kept up to date. "full" before the page reaches the browser. */
export function useGraphics() {
  return useSyncExternalStore(subscribeLook, readGraphics, () => "full" as const);
}

/** True when nothing should move by itself: the visitor's device asks for less motion, or the visitor chose "still". */
export function useStill(): boolean {
  const reduce = useMedia("(prefers-reduced-motion: reduce)");
  return useGraphics() === "still" || reduce;
}

/** True for a mouse or trackpad that can hover; false for touch. */
export function useFinePointer(): boolean {
  return useMedia("(hover: hover) and (pointer: fine)");
}

/** PARTY_MODE, kept up to date. Off before the page reaches the browser. */
export function useParty(): boolean {
  return useSyncExternalStore(subscribeLook, readParty, () => false);
}

/** The look, kept up to date. Night before the page reaches the browser. */
export function useLook() {
  return useSyncExternalStore(subscribeLook, readLook, () => "night" as const);
}

/** The red pill or the blue pill, kept up to date. Blue before the page reaches the browser. */
export function usePill() {
  return useSyncExternalStore(subscribeLook, readPill, () => "blue" as const);
}
