import { served } from "@/data/earlier";

export const dynamic = "force-static";

/*
 * The names of the earlier versions that are served, one on a line. The build writes it to
 * out/earlier/stops.txt, and scripts/bring-earlier.sh reads it to know which versions to copy into the site.
 * So src/data/earlier.ts is the one place that says which versions are open.
 */
export function GET() {
  const names = served().map((v) => v.id);
  return new Response(names.length ? `${names.join("\n")}\n` : "", { headers: { "content-type": "text/plain; charset=utf-8" } });
}
