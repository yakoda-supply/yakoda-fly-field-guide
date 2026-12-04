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
- Initial styling is deliberately neutral and temporary; do not infer an approved visual design from this scaffold.
- Use semantic HTML, keyboard operation, visible focus, readable text and touch targets of at least 48 CSS pixels. Respect reduced motion when adding animation.
- Stay hardware-agnostic and responsive. Confirm hardware, orientation and physical touch sizing before kiosk deployment.
- Preserve existing user files and edits; make focused changes. Use Git for reviewable local work, never overwrite unrelated files.
- Do not invent product facts or substitute generated photography for actual Yakoda product assets.

## Future behavior (not built in the scaffold)
- Attract mode: full-screen local photography, restrained transitions, roughly 10–15 seconds per image, subtle tap-to-explore prompt; optional silent video later.
- Interactive mode: filterable collection and reusable fly detail screen populated from local data.
- Details may include background, fishing guidance, sizes/colors, water type, imitation, life stage, species and recommended pairings when verified in source content.
- Configurable inactivity return to attract mode, clearing filters, detail and gallery selections for the next visitor. Timeout to be confirmed with reading-time tests.
- Kiosk deployment eventually needs automatic startup, power-loss recovery and long unattended/offline testing.

## Current scope and verification
Only scaffold, documentation, local empty catalog, a minimal interactive preview and a clearly labeled synchronization stub. No full import, invented sample flies, API credentials, service worker or kiosk automation yet.
Run `npm run build` and `npm run sync:content` after relevant changes. Inspect browser navigation and catalog loading. Verify offline operation with local files and local server; distinguish internet independence from a PWA with no local server. Add meaningful tests as real behavior is implemented; avoid a large test stack for the scaffold.
