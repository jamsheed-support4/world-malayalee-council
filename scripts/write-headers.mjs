// Writes out/_headers (Cloudflare Pages response headers) after the static export.
// The content security policy lists every outside address the site uses:
//   - www.youtube-nocookie.com (video player) and i.ytimg.com (video thumbnails),
//   - www.facebook.com and www.instagram.com (press posts, loaded only after "Show the post"),
//   - the form service, from NEXT_PUBLIC_FORM_ENDPOINT (forms post to it with fetch),
//   - the Souvenir PDF host (Cloudflare R2), from NEXT_PUBLIC_SOUVENIR_PDF_URL (viewer iframe).
// Fonts are self-hosted by next/font, so no Google Fonts address is needed.
// script-src allows inline scripts: the static export has no server to add nonces, and Next
// writes the page data as inline scripts. 'wasm-unsafe-eval' is for the Pagefind search index.
// style-src allows inline styles: React and Embla set style attributes.

import { writeFileSync } from "node:fs";

// The same .env files `next build` reads, so the policy matches the built pages.
// An already-set variable wins, and the first file that sets one wins.
for (const file of [".env.production.local", ".env.local", ".env.production", ".env"]) {
  try {
    process.loadEnvFile(file);
  } catch {
    // The file doesn't exist.
  }
}

/** The origin of a URL from the environment, or null when unset. Fails on a bad value. */
function origin(name) {
  const value = process.env[name];
  if (!value) return null;
  const url = new URL(value);
  if (url.protocol !== "https:") throw new Error(`${name} must be an https URL: ${value}`);
  return url.origin;
}

const formOrigin = origin("NEXT_PUBLIC_FORM_ENDPOINT");
const pdfOrigin = origin("NEXT_PUBLIC_SOUVENIR_PDF_URL");
const list = (...items) => items.filter(Boolean).join(" ");

const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://i.ytimg.com",
  "font-src 'self'",
  `connect-src ${list("'self'", formOrigin)}`,
  `frame-src ${list("https://www.youtube-nocookie.com", "https://www.facebook.com", "https://www.instagram.com", pdfOrigin)}`,
  `form-action ${list("'self'", formOrigin)}`,
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const headers = `# Cloudflare Pages headers. Written by scripts/write-headers.mjs during pnpm build; edit that file.

# Hashed build files never change, so browsers can keep them for a year.
/_next/static/*
  Cache-Control: public, max-age=31536000, immutable

# Security headers for every response.
/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Strict-Transport-Security: max-age=31536000
  Cross-Origin-Opener-Policy: same-origin
  Content-Security-Policy: ${csp}

# Keep preview and pages.dev deployments out of search results
# (reference/assets/seo/staging-headers.txt).
https://:project.pages.dev/*
  X-Robots-Tag: noindex, nofollow, noarchive

https://:version.:project.pages.dev/*
  X-Robots-Tag: noindex, nofollow, noarchive
`;

writeFileSync("out/_headers", headers);
console.log(
  `write-headers: out/_headers written (form service: ${formOrigin ?? "not set"}, PDF host: ${pdfOrigin ?? "not set"})`,
);
