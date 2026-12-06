## What this file is for
Lines: 1-33
This file turns text into placed glyphs: joining, ligatures, marks and bidirectional ordering, plus widths and metrics. It is a child of the vector module, with use super::star sharing the parent's imports such as Range, Script, BidiInfo, UnicodeBuffer, FontId and the font helpers from the fonts file.

Three public data types describe the result. PlacedGlyph is a Copy record with a font id, a glyph id and an x and y position. Shaped holds a Vec of glyphs, a total width and a Vec of clusters, and derives Default so an empty result is easy to build. ShapedCluster ties a byte range of the source text to the extent of its glyphs, a direction flag, and a range of indices into the glyph list. Ranges are standard library values that carry a start and an end.

## Choosing a face for a character
Lines: 34-143
char_font picks a FontId for one character in a script. It first resolves a Family enum, defined in the base crate: for a theme Face id it tries the loaded url face, filtered by whether the face has a glyph for the character, and otherwise falls back to the family declared in the face file. The function then tries the mono face, the serif face, and the named Display and Body faces, each guarded by a glyph_index check through is_some_and. After those it returns the Arabic faces for Arabic script, the Latin face when its character map covers the character, the emoji face, a host supplied face for the script, and finally the Latin face again, after noting the missing script unless it is Common, Inherited or Unknown. The order is the whole policy, written as a chain of early returns.

emoji_covers asks the emoji face for a glyph. continues_emoji uses matches with character literals and character ranges for the joiner, the presentation selector, the keycap mark, skin tones and tag characters. char_fonts computes a face for every character of a string. It collects the characters and their scripts, and neutral characters, Common or Inherited, take the preceding script through a mutable captured variable in the map closure. A second loop forces a run of emoji into the emoji face when a selector follows or a previous character is already emoji, so a family or skin tone sequence shapes as one ligature.

```mermaid
flowchart LR
A[char_font] --> B[url_font]
A --> C[font_for]
A --> D[host_fonts]
A --> E[note_missing]
```

## The shape cache
Lines: 145-210
shape is the public entry and forwards to shape_in. ShapeKey is a crate-visible type alias for a tuple of text, size bits, bold and family. ShapeCache holds a pair of generations and a HashMap of Shaped values. Like the cache in bounds.rs, get clears everything when the font or asset generation changed, put refuses stale writes and starts over at 16384 entries, and a test-only len method is compiled under cfg test. Values are cloned out, since Shaped derives Clone. The cache lives in a static OnceLock around a Mutex, and a poisoned lock is recovered with PoisonError::into_inner. shape_in builds the key, returns a cached value, or calls shape_uncached and stores the result.

## Shaping a string
Lines: 212-295
shape_uncached does the actual work. An empty string returns the default. It gets the face for every character and a closure font_at that converts a byte offset to a character index by counting characters in the prefix. BidiInfo from the unicode_bidi crate splits the text into paragraphs and visual runs. For each run it builds pieces, consecutive characters sharing a face, merging into the last piece by matching on last_mut with a guard. For a right-to-left run the pieces are reversed.

Each piece goes to rustybuzz: a UnicodeBuffer gets the text and a direction, then rustybuzz::shape returns glyph infos and positions. A running pen position accumulates advances, scaled from font units to the requested size. Glyphs are pushed as PlacedGlyph with offsets, and glyphs with the same cluster number are grouped as tuples. After the loop, the cluster starts are sorted so each cluster's end is the next larger start or the piece end, and a ShapedCluster is pushed, with x0 and x1 ordered by min and max since right to left clusters run backward. The final pen is the width.

## Widths and metrics
Lines: 297-331
text_width and mono_text_width shape with the Sans or Mono family and return the width. text_font_metrics scales the Latin face's ascender and descender, returning None when the face is missing. text_run_extent starts from those and widens them with every face the text uses, because the Arabic face has dots that hang lower than the Latin descender.

The glyph file calls shape, face, char_fonts and shape_in to lay out text, bounds.rs relies on its generation checks, and callers outside the crate use text_width and the metrics to measure labels.
