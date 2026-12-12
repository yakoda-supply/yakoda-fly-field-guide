# Yakoda Fly Field Guide — project guidance

Project-specific guidance only; follow the user's global development and validation preferences. See README.md for commands and PROJECT_STATUS.md for the current handoff.

## Architecture and constraints
- React + Vite + JavaScript, with plain CSS and shared custom-property tokens. No router or global state library; App.jsx owns view, filter and visitor state.
- Runtime must work offline over a local HTTP server. Keep catalog JSON in `public/content/` and photography/fonts in `public/media/`. No runtime CDN, live Shopify requests, analytics, backend or credentials.
- Content synchronization is a separate online Node workflow in `scripts/`. Cheerio is maintainer-only. Do not add TypeScript, Tailwind, a UI library, database, CMS or Electron without discussion.
- Generated `public/content/catalog.json` includes provenance and source titles. Do not hand-edit it for presentation changes. Preserve source facts and photography; no invented product information or generated substitutes.
- `sync:content` refreshes six allowlisted products and media, replacing the catalog only after success. It is not a harmless check. Run only for an intentional content refresh; extraction is theme-specific and fails when required markup disappears.

## Reusable components and logic
- `Header.jsx`: shared sticky brand/home and My list controls, including attract mode. Home resets the visitor session.
- `AttractMode.jsx`: local photo slideshow, explore invitation and pause/resume.
- `FlyDetail.jsx`: reusable photo/color stage, guide sections, size preferences and pairing navigation.
- `ExploreBy.jsx`: collection disclosure for water type, insect and life stage using catalog attributes.
- `VisitorList.jsx`: shared modal, add options and saved list; `ListQr.jsx`: local QR handoff.
- `src/lib/`: product-name formatting, list deduplication, QR text pagination and inactivity timer. Reuse these helpers.
- `src/styles/tokens.css`, `fonts.css`, `app.css`: shared tokens, local font faces and responsive styles. Apply shared UI changes across relevant screens.

## Design conventions
- Educational photographic exhibit, not checkout. Pure black background, immersive real fly photography and quiet controls. Styling is still evolving.
- Local Inter for primary text; IBM Plex Mono for the header's uppercase Fly Field Guide label. Font licenses and provenance accompany the files.
- Collection grids use four columns at desktop widths (1000px+), two at intermediate widths and one on small screens. Detail views stack below 900px.
- Controls need semantic markup, keyboard access, visible focus and at least 48px touch targets. Respect reduced motion. Prefer existing pills, outlined selected guide tabs and borderless add-to-list actions.
- Product display names derive from Shopify `productTitle`, removing leading “Yakoda” and trailing “(3-Pack)”. Apply to pairings, saved entries and QR text; retain original source titles and prose.

## Behavior to preserve
- Tag filtering matches the exact attribute field/value. Field Notes navigation stores the originating fly, selected color/size and scroll position. “Return to [fly]” clears filters and restores that state. Collection-origin Explore by filters clear in place.
- My list is an in-memory visitor shortlist. Preserve explicit preferences; default the add dialog to the active detail color and first size. No preference and Add fly only were removed at the user’s request. Saved indicators are product-level; exact duplicate selections are disabled while other variants remain available.
- Deduplicate identical product/preferences, but retain distinct selections. Allow saving unimported pairings without inventing options or photos. Preferences are not validated stock/SKU combinations.
- QR codes normally contain a hosted mobile-list URL with IDs/options encoded in its fragment. Preserve all entries and preferences; dense/long links fall back to numbered plain-text QR codes. SharedList is independent of the kiosk inactivity timer. Only catalog-sourced product URLs are allowed; see src/lib/list-link.js and README.md. shareBaseUrl lives in src/config/display.json.
- Slideshow and inactivity timings live in `src/config/display.json` (12 seconds / 90 seconds). Reload, inactivity and home reset visitor state. Kiosk startup and recovery remain future deployment work.
