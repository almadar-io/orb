## What this file is for
Lines: 1-67
This module is the Rust port of the AlgorithmCanvas component of the web UI. It takes props that describe bars, slots, cells, buckets and frames, stacks the panels that are present as equal vertical bands, and derives a flat list of LearningShape values in canvas pixels. The shared canvas module then draws them. It lives in the learning module of the patterns crate, and a child module named tests holds its tests.

The top of the file is a block of named constants: default colors, the pointer band height, the bracket row geometry, frame heights, bucket entry widths and so on. Naming layout numbers as consts keeps magic numbers out of the code and lets the compiler inline them.

Several small private helpers read dynamic JSON. list returns a slice of Values for a key, with an explicit lifetime a that ties the slice to the props it came from, and an empty slice when the key is missing. num, text and js_num read numbers and strings, and the comments say they mimic JavaScript behavior such as keeping an empty string and printing a whole number without a decimal point.

## Small shape helpers and the bar strip
Lines: 69-172
finite_value clamps non-finite numbers to zero, like Number.isFinite in the web code, and max_value folds a slice to its largest value starting from 1 so heights never divide by zero. The fold method threads an accumulator through an iterator, here with f32::max.

The helpers t, tone_text and color_text build text shapes. They accept the text as impl Into of String, an argument-position impl Trait that lets callers pass either a str or a String. tinted builds a translucent filled rectangle with an id.

bar_strip draws a row of bars scaled by the largest value, each bar occupying a slot with ten percent padding, plus an optional value label. Labels default to the number only for 24 bars or fewer, using then and or_else on Option and bool. The output list is passed as a mutable reference, so the function appends to it.

merged_pointers combines pointers that sit on the same index into one with joined labels, using iter_mut and find to get a mutable reference to a previous entry, and into_iter, flatten and filter to join optional labels with a middle dot.

```mermaid
flowchart LR
A[bar_strip] --> B[max_value]
B --> C[finite_value]
A --> D[tinted]
A --> E[tone_text]
```

## derive_shapes: panels and bars
Lines: 174-339
derive_shapes is the main public function and, at about 525 lines, the heart of the file. It first reads every list prop and a vertical flag. A presence array of five booleans says which panels are shown, and the panel height is the canvas height divided by their count. A compacting loop gives each present panel the next slot from the top and leaves absent ones at zero. The destructuring let binds the five panel offsets by name.

The bars panel computes bracket headroom from ranges of kind bracket, and reserves a share of the panel for auxiliary bars when they exist. It draws the primary bar strip, then fill ranges as translucent rectangles, then bracket ranges as a horizontal line with two ticks and a label, then the auxiliary strip, then the pointers. Pointers outside the bar range or with an NaN index are skipped. Using NaN as a missing index works because every comparison with NaN is false, and the code adds an explicit is_nan check to be clear.

```mermaid
flowchart LR
A[derive_shapes] --> B[presence of panels]
B --> C[bars panel]
C --> D[ranges and brackets]
C --> E[aux bars]
C --> F[pointers]
```

## Slots, cells, buckets and frames
Lines: 341-699
The slots panel draws boxes horizontally or vertically. A closure named slot_box returns the rectangle for index i, and it captures the layout numbers computed before it. Each slot gets a fill from a match on its state, empty, highlight or filled, and a value label unless empty. When there are no bars, pointers are drawn against the slots with arrows.

The cells panel draws a grid. It finds the largest column and row, reserves space for column and row labels, draws each cell with an optional label and up to four corner texts, and then draws the label rows. Labels are hidden when cells are too small, the same rules as the web.

The buckets panel draws one row per index, with an index box and a chain of entries. The entry width is clamped between a minimum and a maximum, and when a chain does not fit, the extra entries collapse into an overflow box with a plus count. take and enumerate on an iterator give the visible entries.

The frames panel draws a call stack from the bottom up, with fill chosen by state: returning, done or active. Frames show one line or two lines of text depending on height. At the end, the shapes the caller authored in the props are appended through parse_shapes.

```mermaid
flowchart LR
A[panels] --> B[slots]
A --> C[cells]
A --> D[buckets]
A --> E[frames]
A --> F[authored shapes]
```

## The map function and the tests module
Lines: 701-711
map reads width and height with defaults of 600 and 400, derives the shapes, builds a CanvasSpec from the props, and calls canvas::render with the theme and viewport. It always returns Ok, because the Result type is shared with the other pattern mappers. The cfg(test) attribute on the last line declares the mod tests, whose body lives in the file tests.rs next to this one.

## How the crate uses this file
Lines: 710-710
The learning module exposes algorithm-canvas through map; the registration is not in this file. derive_shapes is also public, so other code can ask for the shapes without rendering. The file depends on canvas for CanvasSpec, render and theme_for, on shape for Shape, Align and parse_shapes, and on the map crate for get_f32 and the error type.
