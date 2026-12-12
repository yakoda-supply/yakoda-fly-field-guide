# Project status — December 10, 2026

## Where we left off

Latest focused-view filtering: replaced the secondary filter row with a Filters button beside fly types and results count. `FilterPanel.jsx` is a native modal positioned below the toolbar on desktop and a bottom sheet below 700px. It filters live, shows result counts, restores trigger focus, locks background scrolling, and leaves carousel geometry unchanged on open. Active type/tag filters have removable chips and Clear all. Existing single-tag-plus-type logic remains; grid view retains its previous filter controls. Focused desktop photo height increased about 12%. Browser checks covered no layout shift, Essentials (10), chip removal (40), focus return, and the 390×844 sheet; viewport override reset afterward. Most recent polish: plain action links use weight 300; fishing tips/field facts/saved lists omit the final divider; the large detail photo has square corners again.

Latest collection v1: focused carousel is now the default after attract mode, with native touch/trackpad scrolling, mouse dragging, previous/next buttons, arrow-key browsing, a position counter, and a View all / Focused view switch. Originals / Essentials and existing type/attribute filters apply to both modes. Tapping a neighboring card centers it; tapping the current card opens the existing overlay. `FlyCarousel.jsx` owns scrolling; App owns mode/focused fly. Home resets to focused mode. Detail category/Field Notes links still open filtered grids. Phone layout was reviewed at 390×844, then the browser override was reset. Focused browser checks passed for arrows, neighbor selection, detail opening/closing, grid toggle and Essentials filtering (10 matches). Native touchscreen swiping remains a hardware check.

Latest refinement: fly details now open in a native modal above the still-mounted collection. `FlyOverlay.jsx` animates from the selected tile bounds and reverses on Back/Escape/backdrop click, respects reduced motion, locks background scrolling, and leaves the grid's filters/position intact. Detail scroll snapshots now use the overlay panel. Header and list dialogs remain accessible above the grid. Build, 13 tests, and focused browser checks for opening, Escape/focus return, and nested add-dialog layering passed.

Expanded content import completed: 40 Originals / Essentials 2-packs and 3-packs, with five incomplete Field Guides allowed by user instruction. Empty guide sections are hidden. `npm run sync:content -- --expand` refreshes the full selected scope; without the flag it still refreshes only the original six.

Active project: `/Users/justinfuller/Documents/ChatGPT/💻 Code/yakoda-fly-display`.

We are iterating directly on the local app from browser comments and a Figma reference. The latest completed edit changed collection-tile actions to **“+ Add to my list”**, using the product screen's borderless text styling and retaining 48px touch targets. The user will review rendered results. No further feature implementation is currently authorized by this handoff task.

The working tree contains substantial **uncommitted and untracked work** from these iterations, including components, fonts, QA scripts and dependency changes. Preserve it; do not reset or assume Git HEAD represents the current app.

## Implemented

- Six imported flies with real hero/variant photos, Field Guide copy and provenance: Chimera, Creeky Crawler, Funky P, Purple Reign, Micro Bugger and Quick Caddis.
- Shared persistent header on collection, detail and attract screens; My list is accessible from attract mode too.
- Four-column desktop collection (including unfiltered view), responsive smaller layouts, fly-type filters and expandable Explore by pills for water type, insect and life stage.
- Clickable Field Notes attribute tags. A single active tag can combine with fly type. Field-origin filters offer “Return to [fly]” and restore Field Notes, color/size preferences and scroll position. Collection-origin filters clear in place.
- Immersive detail photo, interactive color thumbnails, selectable sizes, The pattern / How we fish it / Field notes / Pair it with sections.
- My list add actions on tiles, detail pages and pairings; optional preference pills, sole-color/size defaults, No preference and fly-only saves; exact deduplication and removal.
- Local plain-text QR handoff. Long lists split into numbered parts (~650 bytes of entry text per part); oversized entries have a text/photo fallback. No upload or hosted phone page.
- Attract slideshow with 12-second transitions, pause/resume, reduced-motion styling and 90-second inactivity reset. Home and reload also clear visitor state.
- Local Inter variable normal/italic and IBM Plex Mono 400/500/600/700 normal/italic, with licenses.

## Design and decisions

- Pure black, photography-led interface. Larger Yakoda wordmark, centered mono header label on desktop, bold detail titles, outlined guide pills and rounded color choices with dimmed inactive photos. Mobile adapts the layout.
- Display names now omit “Yakoda” and “(3-Pack)” everywhere; this supersedes the earlier request to show full Shopify titles. Original titles remain in the catalog.
- Local HTTP runtime; no accounts, cart, stock validation, backend, hosted QR destination or service worker. Visitor lists intentionally do not persist.
- A filter chosen through Explore by replaces the previous tag and resets type to All flies. Multiple simultaneous attribute filters are not implemented.
- Figma edits are references, not automatic sync. Shared changes should apply across relevant screens. Reuse the same local product photos rather than exporting substitutes from Figma.

Figma reference: [Chimera editable screen, Yakoda team](https://www.figma.com/design/1s2KcBrMOXajGTEIx1xTHU?node-id=5-2). It contains editable text/layers and reusable controls. The original export substituted Inter for the Mac system font; Inter is now local in the app. Subsequent UI updates have been applied in code, so the frame is a reference rather than a complete current-app specification.

## Known limitations and follow-ups

- Six-product sample only. Importer depends on public theme markup; no full catalog import or authenticated Shopify mapping.
- Actual iPhone/Android scanning of text QR codes and physical touchscreen testing remain outstanding. Camera text handling varies; visitors may need the photo fallback.
- Inactivity currently resets without warning, even while a visitor reads or scans. A “Still exploring?” countdown was recommended but **not implemented**.
- Editing preferences on saved entries and undoing removal were recommended but **not implemented**. Visitors can remove and re-add entries.
- Hosted mobile shortlist with photos/product links is a future option, requiring hosting and phone internet while keeping the display offline. Not approved for implementation.
- Kiosk hardware/orientation, production local server, startup, power-loss recovery, lock-down and full-day unattended testing remain undecided.
- Previous npm installs reported four moderate advisories; they were not investigated or fixed. Do not apply broad dependency upgrades as part of routine design work.
- CSS has accumulated iterative overrides. Consolidation could be future maintenance, not a prerequisite for small edits.

## Validation history and continuation

Before this handoff, the last reported build and 11 unit/content tests passed. Earlier targeted Chromium checks covered color/list/QR flows, filters, return navigation, persistent header, responsive layouts and offline font loading. The most recent copy/style edit received build/unit checks but no new browser run. These are historical results, not a fresh audit.

This handoff is documentation-only: no tests, browser automation or screenshots were run. Follow the user's global workflow: minor visual/copy edits get diff review only; functional work gets targeted validation; broader QA requires a request or meaningful risk. Production preview on port 4173 serves `dist/` and needs a rebuild to show source edits; use port 5173 development mode for automatic updates.
