/*
 * Which picture a phone shows when this site is saved to its home screen. One word swaps it everywhere: the
 * phone icon in every page's head and the pictures the web app manifest gives Android.
 *
 *   "night"    white letters on the night ground #0c1719 (the live default since 15 December 2026, on
 *              Christopher's lean: "the other way")
 *   "morning"  deep teal letters on the morning ground #d5eaec (the first way shown, kept here for a swap)
 *
 * Both are "TMade" over "Alex.", candidate (b), on its own ground filled to the edges. None of the candidates is
 * TMade Alex's choice yet; each comes down on TMade Alex's word. public/apple-touch-icon.png is a copy of the night
 * form for pages that name no phone icon: after a swap, copy apple-touch-icon-morning.png over it too.
 */
export const PHONE_ICON: "night" | "morning" = "night";

/* The ground each form is drawn on, for the manifest's colours. */
export const PHONE_GROUND = { night: "#0c1719", morning: "#d5eaec" } as const;
