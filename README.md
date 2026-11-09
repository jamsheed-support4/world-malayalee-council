# World Malayalee Council website

Rebuild of the World Malayalee Council (WMC) public website. Next.js static export, deployed to Cloudflare Pages. English is served at `/` and Malayalam at `/ml`.

Project rules and the design system are in [CLAUDE.md](CLAUDE.md). The original mockup is in `reference/` (read-only).

## Local development

Requirements: Node.js 24 (the exact version is in `.node-version`). pnpm comes through Corepack, which ships with Node, at the version pinned in the `packageManager` field of `package.json`.

```sh
corepack enable          # once per machine, so `pnpm` points at the pinned version
pnpm install
pnpm dev                 # http://localhost:3000
```

Checks that must pass before a task is done:

```sh
pnpm lint
pnpm typecheck
pnpm build               # writes the static site to out/
```

`pnpm build` runs `next build`, then `scripts/export-default-locale.mjs`, which moves the English pages from `out/en/` to the root of `out/`.

## Deploy

The site is deployed with Cloudflare Pages, connected to the GitHub repository. Every push to `main` deploys to production. Other branches get preview deployments.

### Cloudflare Pages settings

In the Cloudflare dashboard: **Workers & Pages → Create → Pages → Connect to Git**, pick the repository, then enter:

| Setting                | Value                                                            |
| ---------------------- | ---------------------------------------------------------------- |
| Production branch      | `main`                                                           |
| Framework preset       | `None`                                                           |
| Build command          | `corepack pnpm install --frozen-lockfile && corepack pnpm build` |
| Build output directory | `out`                                                            |
| Root directory         | leave empty                                                      |

Environment variables (**Settings → Variables and Secrets**, add the same values for both Production and Preview):

| Variable                          | Value | Why                                                                                                                         |
| --------------------------------- | ----- | --------------------------------------------------------------------------------------------------------------------------- |
| `SKIP_DEPENDENCY_INSTALL`         | `1`   | Stops Cloudflare from installing with its own pnpm version (10.x). The build command installs with the pinned pnpm instead. |
| `COREPACK_ENABLE_DOWNLOAD_PROMPT` | `0`   | Lets Corepack download the pinned pnpm without asking for confirmation.                                                     |
| `NEXT_TELEMETRY_DISABLED`         | `1`   | Turns off Next.js telemetry in CI.                                                                                          |

The Node.js version comes from `.node-version`, so `NODE_VERSION` is not needed. The build image must be v3 (the default; **Settings → Build → Build system version**).

### Why the preset is "None"

The "Next.js (Static HTML Export)" preset only fills in `npx next build` and `out`. That skips both the pinned pnpm and the step that moves English to `/`, so the command above is entered by hand.

### Files Cloudflare reads from the build output

- `public/_headers` → `out/_headers`: long-lived caching for `/_next/static/*`, security headers for every page, and `noindex` on `*.pages.dev` addresses.
- `public/_redirects` → `out/_redirects`: the 301s from `docs/route-map.md` (added with the routes).
- `out/404.html` is served for unknown URLs.

### Custom domain

After the first deploy: **Custom domains → Set up a custom domain** → `worldmalayaleecouncil.org`, then add `www.worldmalayaleecouncil.org` and redirect it to the apex.
