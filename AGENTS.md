# Yakoda Fly Field Guide — project instructions

## Purpose and experience
Build a touchscreen-friendly, educational fly catalog for Yakoda retail, in-person events and eventually wholesale displays. Aim for a thoughtful photographic exhibit, not an ecommerce checkout. Prioritize macro photography, discovery and useful Field Guide information.

## Agreed architecture
- React + Vite + JavaScript. Plain CSS with reusable custom-property design tokens.
- Keep UI in `src/`, local catalog JSON in `public/content/`, and images/videos/fonts in `public/media/`.
- Node content synchronization scripts belong in `scripts/`, separate from browser code.
- All runtime content and assets must work without internet using a local HTTP server. No CDN assets, remote fonts, live Shopify calls, analytics or cloud backend dependencies.
- Shopify is the eventual source of truth: https://yakodasupply.com/collections/flies and the Fly Field Guide on product pages, beginning with https://yakodasupply.com/products/yakoda-chimera-3-pack.
- Credentials, if eventually needed, stay in maintainer-only synchronization tools. Never put secrets in `public/`, browser code or VITE-prefixed variables.
- Keep dependencies minimal. No TypeScript, Tailwind, component library, database, CMS or Electron without a demonstrated need and discussion.

## Workflow and design
- Iterate directly in the running browser app with user feedback. Figma is optional reference, not a prerequisite.
- Current collection direction emphasizes large photography, dark edge-to-edge presentation and quiet controls. Treat this as an evolving exhibit design, not a finalized visual system.
- Use semantic HTML, keyboard operation, visible focus, readable text and touch targets of at least 48 CSS pixels. Respect reduced motion when adding animation.
- Stay hardware-agnostic and responsive. Confirm hardware, orientation and physical touch sizing before kiosk deployment.
- Preserve existing user files and edits; make focused changes. Use Git for reviewable local work, never overwrite unrelated files.
- Do not invent product facts or substitute generated photography for actual Yakoda product assets.

## Experience and deployment
- Attract mode is implemented: local hero photographs crossfade every 12 seconds with a bold title and tap-to-explore prompt. Pause control and reduced-motion styling are included; silent video remains future work.
- Interactive mode: filterable collection and reusable fly detail screen populated from local data.
- Details may include background, fishing guidance, sizes/colors, water type, imitation, life stage, species and recommended pairings when verified in source content.
- Inactivity returns to attract mode after 90 seconds and clears the visitor list, filters, detail and color selections. Timings live in `src/config/display.json`; rebuild after editing. Validate reading time in a retail pilot.
- Kiosk deployment eventually needs automatic startup, power-loss recovery and long unattended/offline testing.

## Current scope and verification
The initial scaffold now includes a six-fly sample, authentic local hero and color-variant photographs per fly, type filters, and a basic Field Guide detail screen. Styling remains provisional. No full catalog import, credentials, service worker or kiosk automation.

`npm run sync:content` now performs an online, allowlisted six-product import; it is no longer a no-op. It replaces generated catalog JSON only after all six pages and photographs succeed. Preserve provenance and source tags. Imported content lives in `public/content/catalog.json`; make display overrides separately rather than editing generated content. Theme extraction is intentionally specific and fails if required fields disappear. `cheerio` is a development dependency used only by Node scripts.

Run `npm test` and `npm run build` after relevant changes. Run content synchronization only when refreshing source data, then rebuild the preview. Inspect collection filtering, detail navigation, keyboard focus and local photographs in the browser. Verify internet independence using a local server; distinguish it from a serverless PWA. See `docs/content-inspection.md` for extraction limitations and sample decisions.

## Visitor list
My list is a per-visitor in-memory shortlist, available from the sticky header. Add actions belong on collection tiles, individual fly pages and every recommended pairing (including unimported products). Preserve only explicitly chosen preferences; the default hero image is not a color selection. Offer fly-only saving. Distinguish variant selections but deduplicate identical product/preferences. Keep list data offline; reload or inactivity resets it for the next visitor. These are preferences, not a cart, stock check or guaranteed SKU combination.
