import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// English has no URL prefix (/), Malayalam lives under /ml.
// The static export renders English under out/en/, and
// scripts/export-default-locale.mjs moves it to the root after the build.
// The dev server has no such step, so it rewrites /path to /en/path instead.
export default function config(phase: string): NextConfig {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;

  return withNextIntl({
    reactStrictMode: true,
    images: { unoptimized: true },
    ...(isDev
      ? {
          async rewrites() {
            return [
              { source: "/", destination: "/en" },
              { source: "/:path((?!en(?:/|$)|ml(?:/|$)|_next/).*)", destination: "/en/:path" },
            ];
          },
        }
      : { output: "export" }),
  });
}
