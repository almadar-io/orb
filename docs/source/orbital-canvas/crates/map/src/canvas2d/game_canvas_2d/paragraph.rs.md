## What this file is for
Lines: 1-39
This file lays out paragraphs for draw-text: it breaks text into lines to fit a width the way the web does, and can end lines with an ellipsis. It imports UnicodeSegmentation from the unicode_segmentation crate, which adds a graphemes method to strings so a word can be split on user-perceived characters rather than bytes.

Two plain structs carry the data. Paragraph holds the lines, the index of each line's first character, each line's width and a broken flag that says a word wider than the box was split. ParagraphBox holds the rules: a width, a wrap flag, an optional max_lines and a truncate flag. Both derive Debug and Clone, and ParagraphBox also derives Copy, which is legal because all its fields are Copy. They are pub(crate), visible inside the crate only. The type alias ParagraphKey is a tuple of all inputs, and a constant caps the cache at 16384 entries.

## The paragraph cache
Lines: 40-118
ParagraphCache stores generations, a pair of counters for fonts and assets, and a HashMap from ParagraphKey to Paragraph. Its get method clears the map when the generations changed, then returns a clone. Its put method refuses to store under a stale generation and clears the map when it reaches the entry cap. The cache is simple: it is dropped as a whole rather than evicted one entry at a time.

The cache is a process-wide singleton. paragraph_cache returns a static reference to a Mutex inside a OnceLock. OnceLock initializes a value once, on first use, which makes a lazily built global safe across threads. Each lock call uses unwrap_or_else with PoisonError::into_inner so a panic in another thread does not poison the cache for good. A test-only function, behind cfg test, reports the length.

layout_paragraph is the public entry. It builds a key, converting floats with to_bits because f32 is not Hash or Eq but its bit pattern is. It reads the cache, and on a miss calls layout_paragraph_uncached and stores the result. The lock is released between the lookup and the store, so the layout itself runs without holding it.

```mermaid
flowchart LR
A[layout_paragraph] --> B[ParagraphCache]
B -->|miss| C[uncached layout]
C --> B
B --> D[Paragraph]
```

## Breaking text into lines
Lines: 120-201
layout_paragraph_uncached destructures ParagraphBox in its let and defines a measure closure that shapes a string with the paint crate's vector shaper and returns its width. It then splits the text on newlines. With wrap off each hard line is kept as is, trimmed on the right. With wrap on, each hard line is cut into break segments, and a segment wider than the width is split further by split_wide_word unless truncate is set. The broken flag is or-assigned when any split happens.

The segments are then packed greedily: a candidate line is the current line plus the next segment, and it is accepted when it is empty or fits the width after trimming. Otherwise the line is pushed and a new one starts. The starts vector keeps character indices, counting each newline as one character. After that, max_lines truncates the vectors, and with truncate on, lines that are too wide or that were the last cut line get an ellipsis. Finally the widths are measured and the Paragraph is built.

## Splitting wide words and ellipsis
Lines: 203-241
split_wide_word returns None if the word already fits. Otherwise it walks graphemes with graphemes(true), starting a new chunk whenever adding the next grapheme would exceed the width. std::mem::take moves the current string out and leaves an empty one behind, avoiding a clone. Trailing whitespace is put back on the last chunk.

ellipsize works on a vector of chars, appends the ellipsis character, and pops characters, and any whitespace before them, until the candidate fits or nothing remains. The measure parameter is a dyn Fn reference, a trait object, so the same function serves any measuring closure.

## Where lines may break
Lines: 243-280
break_segments cuts one hard line into pieces a line may break between, following rules of the Unicode line breaking standard named in the comment: after spaces, after hyphens unless a digit follows, after a zero-width space, and between ideographs, kana and Hangul. It returns string slices that borrow from the input, so there are no allocations for the text itself. breaks_between decides one boundary from a previous and next char, using early returns, and matches! patterns for hyphen variants. is_ideographic uses matches! with numeric ranges over the character's code point.

```mermaid
flowchart LR
A[break_segments] --> B[breaks_between]
B --> C[is_ideographic]
A --> D[split_wide_word]
D --> E[ellipsize]
```

## How the crate uses it
Lines: 281-281
mod.rs re-exports this file with pub(crate) use self::paragraph star. The sibling text module, which is not shown here, calls layout_paragraph for draw-text with a width, and editing.rs relies on the resulting lines and starts. The cache key includes the font and asset generations from orbital_canvas_paint, so a font change invalidates every stored paragraph.
