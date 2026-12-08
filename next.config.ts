import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The whole site is written out as plain files (the out/ folder) for GitHub Pages.
  output: "export",

  // The site is served at the root of its address, so there is no base path. Two other builds of it are served
  // from a folder: the preview (/preview) and each earlier version kept as it was (/earlier/<name>). Those builds
  // name their folder in NEXT_PUBLIC_BASE_PATH (scripts/build-preview.sh, scripts/build-stop.sh).
  basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? "",

  // Pictures are served as they are: a static export has no image server.
  images: {
    unoptimized: true,
  },

  // Every page is a folder with an index.html, which is how GitHub Pages likes its addresses.
  trailingSlash: true,

  // Next.js can stop a build to hand an upgrade to an AI helper. This switches that off: upgrades
  // arrive as tested pull requests instead.
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
