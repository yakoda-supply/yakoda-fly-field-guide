# Yakoda Fly Field Guide

A local, touchscreen-friendly fly catalog for Yakoda retail spaces, events and eventually wholesale displays. Education and photography lead the experience. This first milestone establishes a working foundation, not a visual design.

## Start locally

Use Node 24 (see `.nvmrc`) and npm. The project requires Node 22.12 or newer; initial setup uses Node 24.13.1.

```sh
cd "/Users/justinfuller/Documents/ChatGPT/💻 Code/yakoda-fly-display"
npm ci
npm run dev -- --port 5173 --strictPort
```

Open http://127.0.0.1:5173. Edit the application and review changes directly in the browser. Figma is optional. Internet is needed to install dependencies initially, not to run the installed app. Stop a server with Ctrl+C.

```sh
npm run build
npm run preview -- --port 4173 --strictPort
npm run sync:content
```

The production preview is http://127.0.0.1:4173. `sync:content` is explicitly a no-op placeholder: it reports the future sources and changes no files. Build output lives in `dist/`. Vite preview is for local verification, not the final unattended kiosk server.

## Project layout

- `src/App.jsx`: minimal start screen and empty collection with back navigation.
- `src/styles/tokens.css`: temporary neutral CSS tokens.
- `src/styles/app.css`: minimal responsive styling and touch targets.
- `public/content/catalog.json`: local catalog, currently empty; `schemaVersion: 1` and `flies: []`. Product fields remain undecided until source inspection.
- `public/media/images/`, `videos/`, `fonts/`: future local assets; empty directories tracked with `.gitkeep`.
- `scripts/sync-content.mjs`: separate maintainer-only content sync entry point.
- `AGENTS.md`: persistent requirements and development constraints.

Vite copies `public/` into `dist/`. The UI reads catalog JSON from the local server, keeping content separate from presentation. No remote media, fonts, product requests or API credentials are included.

## Content workflow

The eventual source of truth is the [Yakoda fly collection](https://yakodasupply.com/collections/flies) and each product's Fly Field Guide, starting with [the Chimera](https://yakodasupply.com/products/yakoda-chimera-3-pack).

A future Node script will retrieve, normalize and validate source content and download media while online. The display will use only the resulting local files. Public-page extraction versus an authenticated API is not decided; inspect the actual Field Guide structure first. Credentials must never ship to displays. Keep display-specific media selections and future overrides distinct from imported source content.

No catalog import or source-field verification is included in this milestone. Do not treat historical product counts or proposed attributes as verified current data.

## Offline and deployment decisions

Offline means the app, JSON and media reside on the display computer and are served over localhost without internet. Do not open `dist/index.html` using `file://`. A service worker/PWA is not needed for this local-server approach and is deferred. Installation, updating dependencies and future content synchronization require connectivity. The final local server, automatic boot, kiosk lock-down and hardware remain to be selected.

For an offline check, build and start preview, disconnect external networking while leaving localhost available, reload, and use Tap to explore / Back to start. The catalog must load and requests must stay on localhost. Browser developer tools' blanket Offline setting can also block localhost, so it is not equivalent to disconnecting the internet in this architecture.

## Scope and next steps

Implemented: React + Vite + JavaScript, plain CSS tokens, local empty JSON, loading/error/empty states, two-way navigation, Git-ready project and synchronization placeholder.

Next: inspect a representative product's source content, agree on a minimal product schema, bring in a small real-photo sample, and iterate on collection/detail screens. Later: filtering, photographic attract mode (roughly 10–15 seconds per image), inactivity reset, media optimization and kiosk testing. Keep the experience educational; pricing, carts and checkout are outside the current scope.

No Tailwind, UI library, TypeScript, database, CMS, cloud backend, router or global state package. Git is local; no remote repository or publishing is part of this setup.

## Checks

- `npm run build`: production compilation.
- `npm run sync:content`: verify the placeholder is explicit and non-destructive.
- Browser: start → collection → back, keyboard focus, local catalog request, no external runtime requests.
- `git diff --check`: whitespace review for tracked changes.

Use the lockfile and `npm ci` for repeatable installations. Follow [Vite's documentation](https://vite.dev/guide/) for development tooling.
