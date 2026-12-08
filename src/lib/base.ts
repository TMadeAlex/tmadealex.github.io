/*
 * The folder this build of the site is served from. It is empty at the site's own address, "/preview" for the
 * preview, and "/earlier/<name>" for an earlier version kept as it was. The build reads it from
 * NEXT_PUBLIC_BASE_PATH (see next.config.ts).
 *
 * A link made with next/link finds its folder by itself. A plain address of one of the site's own files (the tab
 * icon) does not, so it is written at("/icon.svg"). An address read from the browser has the folder in front of
 * it, so it is read with within(location.pathname).
 */
export const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const at = (path: string): string => `${base}${path}`;

/** A browser's address without the folder in front: /preview/es/trading/ is /es/trading/. */
export const within = (pathname: string): string =>
  base && pathname.startsWith(base) ? pathname.slice(base.length) || "/" : pathname;
