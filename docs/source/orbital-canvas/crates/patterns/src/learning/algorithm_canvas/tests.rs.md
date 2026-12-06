## What this file is for
Lines: 1-67
This file is the test module of algorithm_canvas, declared in mod.rs as mod tests, so its contents are compiled only for tests and live in a separate file to keep the main file short. It begins with use super::*, which brings every name from the parent module into scope, including the private helpers and the Shape type. Child modules can see the private items of their parent, which is how a test module reaches functions that are not public.

Small helpers keep the tests short. near compares an optional float to a number with a tolerance, of filters shapes by ShapeType, by_id finds a shape by id and panics with a message if it is absent, with a lifetime a tying the returned reference to the shape slice, and texts collects the text of every text shape. Two builders, bubble_initial and bubble_mid, produce the props the std-algo-bubblesort behavior sends: eight values drawn from a const array, with pointers and a sorted range after the first pass. Building the input as JSON with the json macro mirrors the real wire format, so the tests exercise the same path as the runtime.

```mermaid
flowchart LR
A[bubble_initial] --> B[derive_shapes]
C[bubble_mid] --> B
B --> D[Shape list]
D --> E[by_id and of]
```

## Bars, labels, pointers and ranges
Lines: 69-229
The first tests check the arithmetic of the bars panel. With eight bars on a 600 by 400 canvas the tallest bar fills 334 pixels of usable height, from the baseline at 360 up to the top padding at 26, and the first bar has an x offset of 7.5 and a width of 60. Labels sit eight pixels above each bar in the label tone. Pointers draw an arrow under the bar and a label in the pointer band, and a control test removes the pointers and expects no arrows.

The range tests check a fill range is a translucent solid band that spans the right slots with a left aligned label, and that removing the range removes the band. Further tests check bar colors come from the bar color, that two pointers on one index merge their labels into the text lo · mid and keep the first color, that pointers outside the bars are dropped, and that labels default to the value up to 24 bars while an empty label hides the text. Each positive test is paired with a control, which is how these tests guard against passing for the wrong reason.

## Mergesort, hashing and the stack
Lines: 231-459
The mergesort test builds bars, an auxiliary strip, a bracket range and a fill range and checks the bars panel is split in two. A comment spells out the arithmetic: primary height 240, baseline 200, bracket headroom 30, usable height 144. It checks the bracket is a horizontal line with two ticks and a label, and that removing the aux bars and ranges restores the full height.

The hashing fixture builds sixteen buckets where keys collide into bucket 1. Tests check the index chip geometry, the entry width and positions, the fills by entry state, and that a chain too long for the row collapses into a plus N overflow chip. The overflow test works out the numbers in comments, such as an entry width of 24 and 23 visible slots, giving 22 shown plus a plus 8 chip.

The stack fixture has ten vertical slots, three filled from the bottom. Tests check the boxes stack bottom up, empty slots draw no value, a vertical pointer points left from beside the box, a horizontal control rises from the panel bottom, slot pointers are ignored when bars are present, and highlight slots take the highlight tone unless colored.

```mermaid
flowchart LR
A[hashing fixture] --> B[index chips]
A --> C[entry chips]
C --> D[overflow chip]
E[stack fixture] --> F[slot boxes]
E --> G[pointer arrow]
```

## Cells, corners and frames
Lines: 461-641
The dp fixture builds a four by five table with header labels, as the std-algo-dp behavior does. Tests check the cell lattice is inset by the label gutters, with the cell width computed as the width minus 20, divided by five. They check that empty-label cells draw no text, that row and column labels sit in the gutters and vanish when absent, and that corner annotations need a cell of at least 28 pixels. The small-canvas test passes a 16 by 10 canvas to show corners and values drop out.

The recursion test builds three frames with different states and checks they stack bottom up in fixed 44 pixel slabs with a stride of 50, with fills by state: muted, highlight and primary. It checks the label and detail text positions. A deep stack of 30 frames compresses to 12 pixels high and drops the detail line below 22 pixels. The arithmetic is explained in comments next to the assertions.

## Panels, user shapes, taps and readouts
Lines: 642-722
A test gives all five families at once with a canvas height of 500 and checks each panel is 100 pixels tall in the fixed order of bars, slots, cells, buckets and frames. Another checks that empty props derive nothing and that authored shapes are appended last.

The scene test calls map with interactive set to true and an onShapeClick event. It checks that the text commands in the packet include the pointer label and the largest value, that a tap at a bar returns one emit with the payload id, type and index, and that a non-interactive scene has no hits. The shape index in the payload is the index into the derived list, so the test relies on the derivation order. The last test adds readouts to the props and checks the packet grows, which shows the shared canvas layer draws readouts on top of the derived shapes.

```mermaid
sequenceDiagram
participant T as Test
participant M as map
participant S as MappedScene
T->>M: props with interactive true
M->>S: scene with hits
T->>S: emits_at x and y
S->>T: event and payload
```

## How the crate uses this file
Lines: 722-722
Nothing else uses this file: it is compiled only under cfg(test) and run by cargo test for the patterns crate. It documents the behavior of derive_shapes and map in mod.rs by example, with each fixture named after the std behavior that produces those props, such as std-algo-bubblesort and std-algo-hashing.
