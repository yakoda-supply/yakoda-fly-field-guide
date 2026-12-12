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

Production builds are installable PWAs. The build generates a versioned service worker that downloads and verifies the complete app, catalog, photography (including every color), and local fonts. Wait for **Offline ready** on the attract screen before disconnecting. Development mode does not register the worker. Serve production files over HTTPS (localhost also works); do not open `dist/index.html` via `file://`.

Open the offline status for installation instructions, a storage persistence request, and retry/update checks. On iPad, open the final URL in Safari and use Share → Add to Home Screen. Android browsers offer Install app or Add to Home screen. Each device and origin has its own storage: moving from pages.dev to a Yakoda subdomain requires a fresh installation/download. Private browsing, clearing site data, or browser storage eviction can remove the offline edition. Persistent storage is requested on the **Keep offline** button; browsers decide whether to grant it.

Updates install a complete verified edition before becoming eligible to activate. Download failures retain the prior edition. An update waits while a visitor browses, then activates/reloads on the attract screen when this is the only open client. With multiple tabs/windows, close extra ones or allow all clients to close naturally. Checks run on reconnect and every 15 minutes while visible. A missing cache entry is detected on startup/resume and can be repaired with Retry. No Shopify or other external runtime dependency is introduced.

Cloudflare Pages uses `npm run build`, output `dist`, and Node 24. `public/_headers` prevents stale worker/HTML/catalog responses while keeping hashed build assets immutable. The generated worker verifies SHA-256 for each file, rejecting mixed deployment content. No server functions, database, paid service, or live content synchronization is required.

PWA installation removes normal browser chrome; it does not enforce kiosk restrictions or prevent sleep. Configure those on the tablet. Physical iPad/Android installation, eviction, sleep/resume, and long-duration kiosk operation still need device validation.

To expand the sample intentionally, run `npm run sync:content -- --expand`. This discovers products in All Flies that also belong to Yakoda Originals or Yakoda Essentials and have a source title ending in `(2-Pack)` or `(3-Pack)`. Assortments and subscriptions are excluded; sold-out patterns are included. Expanded imports allow incomplete Field Guides and retain only available source content; empty guide sections are hidden. Source product data and photographs must still pass validation before the catalog is replaced. The command requires internet access. Without `--expand`, the importer still refreshes only the original six products.

## Optional validation commands

Choose validation appropriate to the task and the user's development preferences; these commands are not a requirement for every visual edit.

- `npm test`: content integrity, extraction, list behavior, inactivity and QR text/decoding checks.
- `npm run build`: production compilation.
- `git diff --check`: whitespace review.
- `npm run test:browser`: broader Chromium flow checks, including a real 90-second idle reset; allow about two minutes.
- `node scripts/qa/tag-check.cjs`, `explore-check.cjs`, or `qr-check.cjs` (each under `scripts/qa/`): focused browser checks.

Browser scripts expect preview on port 4173. Install Chromium once with `npx playwright install chromium`; scripts may save screenshots to `/tmp/`. Physical phone scanning, touchscreen sizing and unattended kiosk reliability require separate validation.

## Offline validation

- `npm test` includes service-worker lifecycle checks: network-free serving, failed/mismatched update protection, idle-only activation, multi-client safety, old-edition cleanup, and cache repair.
- After `npm run build`, `npm run test:pwa` uses an isolated local server and disposable Playwright profile to check offline reopening, color photography, failed/successful updates, and responsive installation guidance. Requires Chromium and permission to launch a test browser. It never modifies the deployed site or installed browser data.
- Manual check: open the production preview, wait for Offline ready, stop the preview server, reload, and browse product/color views. Reconnect before testing an update.

## My List handoff

The kiosk list remains temporary. QR handoff now encodes product IDs and selected Color/Size values in the fragment of a link to `shareBaseUrl` in `src/config/display.json`. No list database, account, email, or backend is required. A standalone mobile list resolves trusted catalog names, photographs and product-page URLs; it has no inactivity reset. Visitors keep the URL via browser history, bookmarking or Copy list link. Internet is needed for a first visit unless the app was already saved offline on that device.

Selections in incoming links are bounded and validated. No incoming URL, product title or image source is trusted. Missing catalog products show an unavailable label; stock and exact purchasable variants must be checked on the storefront. QR codes that would be too dense fall back to the existing numbered text codes, preserving all entries. Offline kiosks can generate both formats.

Saved indicators appear on grid/focused cards, detail views and recommendations. They indicate that some selection of the fly is saved; clicking allows another variant. The add dialog disables exact duplicate selections, and My List also offers Add another variant. Product links use the catalog’s verified source URLs.

During local development the QR targets the deployed guide; use Preview mobile list locally until the receiving-page update has been deployed. Change `shareBaseUrl` when adopting a Yakoda subdomain. Previously distributed links keep using their original origin.
