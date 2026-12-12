# Yakoda Fly Field Guide

An offline, touchscreen-friendly fly catalog for Yakoda retail spaces, events and future wholesale displays. Visitors explore real macro photography and Field Guide content, filter flies and take a shortlist away via QR. The current sample contains six flies; the experience is educational, not ecommerce checkout.

## Run locally

Use Node 24 (`.nvmrc`) and npm; package engines require Node 22.12 or newer.

```sh
cd "/Users/justinfuller/Documents/ChatGPT/💻 Code/yakoda-fly-display"
npm ci
npm run dev -- --port 5173 --strictPort
```

Open [development preview](http://127.0.0.1:5173/). Development changes reload automatically. Stop with Ctrl+C.

For a production-build preview:

```sh
npm run build
npm run preview -- --port 4173 --strictPort
```

Open [production preview](http://127.0.0.1:4173/). **Rebuild after source changes to update this preview.** Vite preview is not the final unattended kiosk server.

## Stack and structure

React 19, Vite 8, JavaScript and plain CSS. `qrcode` generates codes locally. Cheerio handles online content import; Playwright and jsQR support development checks. Inter and IBM Plex Mono are bundled locally with licenses.

| Location | Purpose |
| --- | --- |
| `src/App.jsx` | Catalog loading, collection, navigation, filters and visitor state |
| `src/components/` | Shared Header, AttractMode, FlyDetail, ExploreBy, VisitorList and ListQr |
| `src/lib/` | Product names, list identity, QR text and inactivity helpers |
| `src/styles/` | Tokens, local font declarations and responsive CSS |
| `src/config/display.json` | Slideshow and inactivity timings |
| `public/content/catalog.json` | Generated catalog and source provenance |
| `public/media/` | Local photographs and fonts; video directory reserved |
| `scripts/sync-content.mjs` | Online allowlisted content importer |
| `scripts/tests/`, `scripts/qa/` | Unit/content checks and browser scripts |
| `docs/content-inspection.md` | Source extraction details and limitations |
| `AGENTS.md`, `PROJECT_STATUS.md` | Project conventions and development handoff |

## Content and offline operation

Sources: [Yakoda flies](https://yakodasupply.com/collections/flies) and product Fly Field Guides, starting with [Chimera](https://yakodasupply.com/products/yakoda-chimera-3-pack).

`npm run sync:content` intentionally downloads six allowlisted product pages and photographs and replaces the generated catalog after all succeed. It requires internet; rebuild afterward. Public HTML extraction is theme-specific; Shopify metafield/API mappings have not been verified. Presentation overrides belong in app code, not generated content.

Offline means serving installed app files, JSON, images and fonts over localhost with external networking unavailable. Do not open `dist/index.html` via `file://`. Dependencies and content updates need connectivity; runtime does not. No service worker/PWA or cloud service is required. Browser DevTools' blanket Offline mode may also block localhost, so it is not equivalent to disconnecting external networking.

To expand the sample intentionally, run `npm run sync:content -- --expand`. This discovers products in All Flies that also belong to Yakoda Originals or Yakoda Essentials and have a source title ending in `(2-Pack)` or `(3-Pack)`. Assortments and subscriptions are excluded; sold-out patterns are included. Expanded imports allow incomplete Field Guides and retain only available source content; empty guide sections are hidden. Source product data and photographs must still pass validation before the catalog is replaced. The command requires internet access. Without `--expand`, the importer still refreshes only the original six products.

## Optional validation commands

Choose validation appropriate to the task and the user's development preferences; these commands are not a requirement for every visual edit.

- `npm test`: content integrity, extraction, list behavior, inactivity and QR text/decoding checks.
- `npm run build`: production compilation.
- `git diff --check`: whitespace review.
- `npm run test:browser`: broader Chromium flow checks, including a real 90-second idle reset; allow about two minutes.
- `node scripts/qa/tag-check.cjs`, `explore-check.cjs`, or `qr-check.cjs` (each under `scripts/qa/`): focused browser checks.

Browser scripts expect preview on port 4173. Install Chromium once with `npx playwright install chromium`; scripts may save screenshots to `/tmp/`. Physical phone scanning, touchscreen sizing and unattended kiosk reliability require separate validation.
