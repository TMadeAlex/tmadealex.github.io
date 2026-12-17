import type { MetadataRoute } from "next";
import { PHONE_GROUND, PHONE_ICON } from "@/data/phone-icon";

/* Built once into manifest.webmanifest. Pictures are named relative to this file, so a build served from a folder
   finds them too. display "browser": a site saved to a home screen opens as it does today. */
export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TMade Alex",
    short_name: "TMade Alex",
    start_url: "./",
    scope: "./",
    display: "browser",
    background_color: PHONE_GROUND[PHONE_ICON],
    theme_color: PHONE_GROUND[PHONE_ICON],
    icons: [
      { src: `phone-${PHONE_ICON}-192.png`, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: `phone-${PHONE_ICON}-512.png`, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: `phone-${PHONE_ICON}-512.png`, sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "phone-monochrome-512.png", sizes: "512x512", type: "image/png", purpose: "monochrome" },
    ],
  };
}
