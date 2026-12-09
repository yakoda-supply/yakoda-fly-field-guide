# Yakoda Fly Field Guide

A local, touchscreen-friendly fly catalog for Yakoda retail spaces, events and eventually wholesale displays. Education and photography lead the experience. The current prototype uses six real flies and photographs as a working design canvas. Styling remains provisional.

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
npm test
```

The production preview is http://127.0.0.1:4173. `sync:content` downloads the six allowlisted public product pages and hero and color-variant photographs per fly. It updates the generated local catalog after all downloads succeed. Rebuild afterward to update production preview. Internet is required for synchronization. Build output lives in `dist/`. Vite preview is for local verification, not the final unattended kiosk server.

## Project layout

- `src/App.jsx`: photo collection, type filters and Field Guide details with back navigation.
- `src/components/FlyDetail.jsx`: photographic stage and four touch-friendly Field Guide sections.
- `src/styles/tokens.css`: CSS tokens for the evolving dark photographic exhibit.
- `src/styles/app.css`: minimal responsive styling and touch targets.
- `public/content/catalog.json`: generated six-product catalog with Field Guide text, attributes, sizes/colors, pairings and source provenance.
- `public/media/images/`, `videos/`, `fonts/`: local assets; images contains source hero and color-variant photographs. Videos and fonts are reserved for future use.
- `scripts/sync-content.mjs`: separate maintainer-only importer using Cheerio to parse public HTML.
- `AGENTS.md`: persistent requirements and development constraints.

Vite copies `public/` into `dist/`. The UI reads catalog JSON from the local server, keeping content separate from presentation. No remote media, fonts, product requests or API credentials are included.

## Content workflow

The eventual source of truth is the [Yakoda fly collection](https://yakodasupply.com/collections/flies) and each product's Fly Field Guide, starting with [the Chimera](https://yakodasupply.com/products/yakoda-chimera-3-pack).

The Node script retrieves, normalizes and validates source content and downloads media while online. The display will use only the resulting local files. The sample uses public-page extraction. An authenticated API may be more robust later; underlying metafield names have not been verified. Credentials must never ship to displays. Keep display-specific media selections and future overrides distinct from imported source content.

Six allowlisted products have been imported. See `docs/content-inspection.md` for verified fields, source URLs and extraction limitations. No full-catalog import is included.

## Offline and deployment decisions

Offline means the app, JSON and media reside on the display computer and are served over localhost without internet. Do not open `dist/index.html` using `file://`. A service worker/PWA is not needed for this local-server approach and is deferred. Installation, updating dependencies and future content synchronization require connectivity. The final local server, automatic boot, kiosk lock-down and hardware remain to be selected.

For an offline check, build and start preview, disconnect external networking while leaving localhost available, reload, and filter the collection, open a fly and return to the collection. The catalog must load and requests must stay on localhost. Browser developer tools' blanket Offline setting can also block localhost, so it is not equivalent to disconnecting the internet in this architecture.

## Scope and next steps

Implemented: React + Vite + JavaScript, plain CSS tokens, six real fly records and local photographs, source provenance, type filters, basic detail views and an online Node importer. The collection is the initial screen for design iteration.

Next: refine collection photography, spacing and typography in the browser. Later: richer filtering, multiple photos per fly, photographic attract mode (roughly 10–15 seconds per image), inactivity reset, media optimization and kiosk testing. Keep the experience educational; pricing, carts and checkout are outside the current scope.

No Tailwind, UI library, TypeScript, database, CMS, cloud backend, router or global state package. Git is local; no remote repository or publishing is part of this setup.

## Checks

- `npm run build`: production compilation.
- `npm test`: verify local photo hashes, required sample fields, Chimera pairings and fail-closed extraction.
- `npm run sync:content`: refresh the sample when needed (online; replaces generated catalog).
- Browser: collection → filter → detail → back, keyboard focus, local catalog/photos, no external runtime requests.
- `git diff --check`: whitespace review for tracked changes.

Use the lockfile and `npm ci` for repeatable installations. Follow [Vite's documentation](https://vite.dev/guide/) for development tooling.

## Attract mode

The display starts with a full-viewport slideshow of the six local hero photographs, a bold Fly Field Guide title and a Tap to explore prompt. Tap anywhere on the main invitation (or press Enter/Space) to enter the collection. A discreet Pause control stops rotation. Images crossfade every 12 seconds; reduced-motion preferences disable fading.

After 90 seconds without pointer, touch, keyboard or scrolling activity, the display returns to attract mode and clears the previous visitor's filter, fly, section and color selections. The timer also checks elapsed time when a suspended tab resumes. Configure `slideDurationMs` and `inactivityTimeoutMs` in `src/config/display.json`, then rebuild. These defaults need real reading-time testing before deployment. The slideshow fills the browser viewport; browser chrome/OS kiosk lockdown remains a deployment task.

## My list

A subtle My list link with an entry count stays in the header while browsing. Use + My list on collection tiles, fly pages or recommended pairings. The add dialog offers optional source option fields (color, size and any other product options), prefilled only with selections explicitly made on the current fly page. Choose Add fly only to omit them. Sizes in Field Notes are now selectable and can be toggled off.

Identical product/preferences are deduplicated; distinct preferences and fly-only entries can coexist. Entries can be removed. Pairings outside the sample can be saved by product ID and name without invented options or photography. The list is an in-memory visitor shortlist and clears on reload or the 90-second inactivity reset. It does not check stock or validate that a combination is an available SKU; no checkout, export or sharing has been added.

The Yakoda Fly Field Guide header button returns to attract mode and resets the visitor session, including My list, just like inactivity.
