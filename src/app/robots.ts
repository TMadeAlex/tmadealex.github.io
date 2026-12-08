import type { MetadataRoute } from "next";

export const dynamic = "force-static";

/*
 * Two folders are never for search engines: the earlier versions of this site (/earlier/) and the preview of
 * the next one (/preview/). Everything else is left to each page's own mark, which follows `indexable` in
 * src/data/site.ts: while that is false every page says "do not list me", and a search engine has to be able
 * to read a page to see that, so nothing else is closed here.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/earlier/", "/preview/"] } };
}
