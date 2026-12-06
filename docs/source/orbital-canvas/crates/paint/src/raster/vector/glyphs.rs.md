## What this file is for
Lines: 1-4
This file turns shaped text into paths and bitmaps. It covers a text layout, the glyph outlines grouped by colour run, colour emoji glyph painting, one glyph's coverage bitmap for the glyph atlas, and the final fill. It is a child of the vector module, and use super::star shares the parent's imports, such as FontId, PathBuilder, Pixmap, Transform and the shaping functions defined in sibling files.

## Collecting a glyph outline
Lines: 5-69
GlyphOutline is a struct that borrows a mutable PathBuilder for a lifetime named a, plus an origin, a scale and a pending contour. It exists because the font parser reports outlines through callbacks, and this value receives them. Segment is a Copy enum with Move, Line, Quad and Cubic variants carrying floats.

The point mapping method p scales a font-unit point and flips the y axis, since fonts have y up and the canvas has y down. The flush method takes the pending contour with std::mem::take, which swaps in an empty Vec, then checks whether all points coincide. A contour of one repeated point encloses nothing, and a stroke would draw it as a dot, so it is dropped; the comment cites a Latin u that looked like an umlaut. Otherwise it replays the segments into the builder with a match, and optionally closes. The flat_map closure returns a Vec per segment so the iterator can yield one to three points.

The Drop trait implementation flushes any unfinished contour when the value goes out of scope, so the last contour is never lost, which is the RAII pattern. The impl of ttf_parser::OutlineBuilder, a trait defined in that crate, supplies move_to, line_to, quad_to, curve_to and close. move_to flushes the previous contour, and close flushes with closing.

```mermaid
flowchart LR
A[ttf_parser] --> B[GlyphOutline]
B --> C[Segment]
B --> D[PathBuilder]
```

## Text paths and colour glyphs
Lines: 97-241
TextPaths holds the main path, a faux bold path and a list of ColorGlyph values, small Copy records of font, glyph id, position and scale. is_color_glyph asks a face whether a glyph is painted from colour layers. TextPaths::bounds collects the path box and the colour glyph boxes and combines them with try_fold, a fold that stops at the first None, here when Rect::from_ltrb rejects an invalid rectangle.

LayerPainter implements ttf_parser::colr::Painter, a trait whose methods the parser calls while walking a COLR glyph. The struct borrows a pixmap mutably, keeps a stack of transforms and clips, a current outline, an alpha and an accumulated box. outline_glyph reads the glyph outline from the emoji face. paint accepts only solid paints, using let else to ignore gradients, clips with the outline or the innermost clip, grows the box, and fills the path on the pixmap. push_transform conjugates the font transform by the y flip, and pop_transform never pops the last entry. The other trait methods are intentionally empty. layer_painter builds a painter placed at the glyph's origin and scale.

## Painting one colour glyph
Lines: 243-298
paint_color_glyph paints a glyph's layers. When the text colour is fully opaque it paints directly. When there is partial alpha, overlapping layers would compound it, so the glyph is first painted whole onto a temporary Pixmap sized from its device bounds and then composited with a PixmapPaint opacity through draw_pixmap. color_glyph_bounds measures a glyph by painting it onto a one pixel scratch pixmap and reading the painter's accumulated box, the idea being that painting is the measurement.

## Layout and text paths
Lines: 300-386
TextLayout holds a shaped run, the left pen position and the baseline. text_layout shapes the text with the shape function from another file, picks the left position from the alignment with a match, and places the baseline from the Latin face's ascender and descender scaled to the size. text_path destructures that struct in a let else with a pattern, loops over glyphs, skips faces that are missing, pushes colour glyphs aside, and outlines the rest into two builders, one for everything and one for the faux bold copy used when a bold face lacks a real bold. It returns None when nothing was produced.

## Colour runs and the bitmap
Lines: 388-543
glyph_colors starts with a Vec of the base colour and, for each cluster, finds the run containing the cluster's first character, using partition_point, a binary search over sorted char offsets, to convert a byte index to a character index. text_paths_by_color does the same work as text_path but keeps one group of builders per distinct colour, in first-use order. It has an allow attribute for clippy's too many arguments lint, and ends with filter_map and collect.

GlyphBitmap holds a coverage Vec of bytes. rasterize_glyph renders one glyph with tiny_skia: it builds the outline at a fractional origin, computes padded integer bounds, fills a white path on a Pixmap, adds a round stroke of 4.5 percent of the size for faux bold, and keeps only the alpha byte of each four byte pixel with chunks_exact. The glyph atlas uses this coverage.

## Filling text
Lines: 545-569
fill_text fills the main path with the colour, paints each colour glyph, and strokes the faux bold path with a Stroke value and sk_stroke, a conversion function from the parent module.

The vector module's draw_command calls fill_text, text_path and text_paths_by_color, bounds.rs calls text_path, and glyph atlas code outside this file calls rasterize_glyph.
