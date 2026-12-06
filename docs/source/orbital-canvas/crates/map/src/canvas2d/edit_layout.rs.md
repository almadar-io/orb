## What this file is for
Lines: 1-21
This file computes caret and selection geometry for one painted line of editable text. The line has already been shaped, which turns text into positioned glyph clusters, and bidi reordered, which arranges left-to-right and right-to-left runs for display. The comment gives the rules: each character gets the visual interval of its cluster, and a cluster of several characters such as a lam-alef ligature is divided equally in logical order along the run's direction. A caret index sits on one edge of a neighbouring character, chosen by bidi levels.

EditLayout is a struct visible only inside the crate, as pub(crate) says. It holds the start index of the line, the width, the caret x of each logical index from zero to the number of characters, and the visual interval of each character. It imports TextFamily from the base canvas crate and BidiInfo from the unicode_bidi crate.

## Merging ranges
Lines: 23-38
EditLayout::ranges takes a from and to character index local to the line and returns merged visual intervals, used for drawing a selection highlight. It clamps the indexes with min, copies the slice into a new vector with to_vec, sorts by the left edge using total_cmp, and merges overlapping intervals. last_mut gives a mutable reference to the last merged interval, and a match arm with a guard extends it when the next interval starts within a small gap, otherwise it pushes a new one. The result is the minimal set of rectangles that cover the selection, even when bidi text splits it into pieces.

```mermaid
flowchart LR
A[spans] --> B[sort by left]
B --> C[merge near]
C --> D[ranges]
```

## Laying out a line
Lines: 40-93
layout_line takes the line, its start index, a size, a bold flag and a family, and returns an Option, with None when a character has no shaped glyph. An empty line gives a layout with a single caret at zero. Otherwise it calls orbital_canvas_paint::vector::shape, defined in another crate, and builds the byte offset of each character with char_indices.

For each shaped cluster it finds the characters it covers with partition_point, a binary search on a sorted slice, and divides the cluster's interval equally among them. For a right-to-left cluster the order is reversed with the index m minus one minus j. Results go into a vector of Option intervals, and collecting them into an Option of a vector with the question mark fails the whole function if any character has no span. That is the Option collect idiom: all values present gives Some of the vector.

Next it builds BidiInfo for the line and defines closures. level_of reads the bidi level of a character, trailing gives the edge after a character in its own direction and leading gives the edge before it.

## Caret edges
Lines: 93-129
The edges are produced by mapping each logical index from zero to n. A match on a pair, the previous index from checked_sub and the next index from then_some, covers four cases. With both neighbours, if the previous level is not above the next one, the caret sits at the trailing edge of the previous character; otherwise at the leading edge of the next one, the facing edge of the lower level neighbour in the comment's wording. At the line start, the caret goes to the first character's leading edge if its level equals the paragraph level; otherwise to the paragraph direction's start of the line, which is the width for right-to-left and zero for left-to-right. The line end mirrors this. An empty pair gives zero. The function returns a Some of EditLayout.

## How the crate uses it
Lines: 1-129
The text painting and editing code of the map crate, defined elsewhere, calls layout_line for each painted line to place the caret and selection, and uses ranges to draw selection rectangles. The crate visibility keeps both items out of the public API.
