## What this file is for
Lines: 1-36

This file draws plain text on the GPU. Each glyph is rasterized once with tiny-skia into an R8 coverage page, and every text run becomes instanced quads tinted by the text colour. Shaping, bidirectional text and joining stay in the vector module of the paint crate; this file only places already shaped glyphs and caches their coverage.

Constants set the page size, the page budget and the quarter pixel factor. GlyphInstance is a repr C struct of three float arrays that derives Pod and Zeroable from bytemuck, which lets it be cast to bytes for the GPU. GlyphKey derives Copy, PartialEq, Eq and Hash so it can be a HashMap key; it combines face, glyph id, size in quarter pixels, faux bold and the quarter pixel origin on each axis.

```mermaid
flowchart LR
A[GlyphKey] --> B[Entry]
B --> C[Page]
C --> D[GlyphPass]
```

## Entries, shelves and pages
Lines: 38-85

Entry records where a glyph sits: an Option of a page id, which is None for a glyph with no ink such as a space, plus position, bearing and size. Using Option makes the empty case explicit in the type.

Shelf and Page implement shelf packing. Page::alloc filters shelves that are tall enough and have horizontal room, picks the tightest by min_by_key, and otherwise starts a new shelf if vertical room remains. It returns None when the page is full, which the caller treats as a signal to evict or grow. The iterator chain of filter and min_by_key is lazy and runs in one pass.

## GlyphPass construction and frame budget
Lines: 87-233

GlyphPass owns the pipeline, bind group layout, sampler, the pages, a HashMap of entries and counters. new calls with_limits with the defaults, which lets tests choose small pages. The pipeline uses an instance step mode vertex buffer described through the vertex_attr_array macro, and alpha blending.

The methods pipeline and bind_group borrow data out of self and return references, and bind_group returns an Option reference found by id. Two accessors are compiled only under cfg test. begin_frame advances the frame counter and, while pages exceed the budget, removes the least recently used page and drops its entries with retain.

## Allocation and rasterization
Lines: 235-397

new_page creates an R8Unorm texture with COPY_DST usage and a bind group, and pushes a Page. allocate tries every page, then a new page under the budget, then clears the least recently used page that this frame has not drawn from, and finally grows past the budget. Clearing a page also removes its entries, so stale cells cannot be read.

ensure is the cache lookup. On a hit it refreshes the page's last_used and returns the Entry, which is Copy. On a miss it rasterizes through vector::rasterize_glyph, pads the bitmap by one texel, copies rows into a cell, and uploads with queue.write_texture. A let else handles a glyph with no bitmap by caching an empty Entry. The question mark operator returns None early when no cell fits.

```mermaid
stateDiagram-v2
[*] --> Lookup
Lookup --> Hit : key cached
Lookup --> Rasterize : miss
Rasterize --> Upload : cell found
Upload --> Hit : entry stored
```

## Placing text
Lines: 399-486

place_text turns one DrawCommand into instances grouped by page. A let else pattern destructures the Text variant, matching halo as None and rotation as 0.0, and returns None for anything else so the caller draws it on the CPU. It also returns None for colour glyphs or glyphs too large for a page.

For each shaped glyph it splits the position into an integer pixel and a quarter pixel with div_euclid and rem_euclid, builds a GlyphKey, calls ensure, and converts the rectangle to clip space and the uv to page fractions. Runs are grouped by page in first use order.

This file is used by the sibling renderer code, defined elsewhere, which calls begin_frame, place_text, and then draws each run with pipeline and bind_group.
