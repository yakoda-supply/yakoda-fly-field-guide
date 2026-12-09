# Public content inspection — December 4, 2026

## What the Chimera page exposes

Source: https://yakodasupply.com/products/yakoda-chimera-3-pack
Collection: https://yakodasupply.com/collections/flies

The rendered HTML includes Field Guide name, description paragraphs, fishing tips, water types, insect imitations, life stage and target species. Current theme classes start with `ai-fly-guide__`; suffixes are generated, so the importer uses class-prefix selectors. This confirms public availability, not underlying metafield names or storage implementation.

Chimera's guide has Rivers, Creeks, Stillwater and High Alpine Lakes; Hopper, Beetle, Ant and Caddis; Adult; and Cutthroat, Brook, Brown and Rainbow Trout. Colors are Cinnamon, Purple and Black; sizes are 10, 12, 14 and 16. The separate Pair it with section names Funky P, Hot Wire CDC Pheasant Tail and Purple Reign. Pairing cards expose product IDs rather than links; keep those IDs and names and resolve only imported products locally.

The `back-in-stock-helper` script embeds product JSON with title, handle, tags, variants, option names, media dimensions and featured photograph. Parse it with JSON.parse, never execute it. This is a theme/app-specific extraction hook, not a stable Shopify API contract. Changes to that helper or guide markup require importer review. No credentials or Admin API were used.

## Six-pattern sample

| Pattern | Source handle | Website tag classification |
| --- | --- | --- |
| Chimera | yakoda-chimera-3-pack | dry fly |
| Creeky Crawler | yakoda-creeky-crawler-3-pack | nymph |
| Funky P | yakoda-funky-p-3-pack | nymph |
| Purple Reign | yakoda-purple-reign-3-pack | nymph |
| Micro Bugger | yakoda-micro-bugger-3-pack | nymph |
| Quick Caddis | yakoda-quick-caddis-3-pack | nymph |

Each source is `https://yakodasupply.com/products/{handle}`. Micro Bugger is tagged nymph despite its Bugger name; do not silently recategorize. Filters follow these tags, not inferred fishing use. This sample therefore has Dry flies and Nymphs, no Streamers yet.

## Local content and photography

Each record preserves source title/tags, Field Guide paragraphs and tips as plain text, four labeled attribute lists, source option values, pairing IDs/names and provenance. No source HTML is injected into the UI. Options include all listed variants, regardless of current stock. The display omits price, inventory and commerce controls.

One featured source photograph per product is downloaded at its source dimensions with no generated replacements or cropping. All six are 4:3 photographs. Original source URLs, retrieval timestamp and SHA-256 checksums of HTML and image bytes are stored in catalog records. Local photo filenames include a content hash. Source photos are about 617 KB combined. The Chimera Field Guide also has a GIF; animated guide media and additional color/angle photos are deferred.

The importer is intentionally restricted to these six handles. Network responses have timeouts and source-host checks; catalog replacement happens only after every product and photograph succeeds. Old unused images are retained for explicit review. Do not hand-edit generated catalog data; add a separate override layer if needed. Publication rollback and broader import validation can be extended when the catalog grows.

## Interface decisions

The app now opens in attract mode, with one tap into this collection. Use a dark, edge-to-edge two-column grid (one column on narrow screens), uncropped source photos, small overlaid names, quiet underline-style type filters and a simple detail view. Detailed attributes stay in the Field Guide rather than the collection cards. System typography remains provisional. Related flies within the sample can be opened; other pairings appear as text. Back navigation preserves the active filter and restores focus to the originating card. This is a functional starting point, not an approved visual system. Attract mode and inactivity handling are now implemented; see the README for timings.

## Individual fly view

The detail screen now uses a large uncropped photograph beside a four-section Field Guide: The pattern, Fish it, Field notes and Pair it with. Section buttons are compact, content-width pills with at least 48 CSS pixels of height and 8px gaps; fishing tips are numbered, attributes and options are grouped, and locally available pairings have photo buttons. Unimported pairings remain text. On wide screens the photo stays visible while the guide scrolls; narrow screens stack photo above content with a single page scroll. Opening another fly resets to The pattern and the top of the page. Returning to the collection restores the original card focus and active filter. No motion, new content downloads or dependencies were added.

## Interactive colors

Color now appears as labeled photograph choices over the main image, rather than a duplicate Field Notes row. Selecting a color switches to the source variant's featured image; no recoloring or inferred image matching is used. The importer finds the Color option by name, groups variants across sizes, and requires a featured photograph for each color before publishing the catalog. Local `colors` records include name, source variant ID and image provenance. The six-fly sample has 18 color entries; existing hero photos are reused when identical. All photography stays local at runtime.

Controls have visible selection, accessible names, keyboard operation and 56px minimum height. Longer lists scroll horizontally. Changing Field Guide sections preserves color; opening a new fly resets to its hero-matching color (or first source color). Single-color flies show their one labeled photograph choice. Source option data remains intact even though the duplicate Color row is hidden in Field Notes.
