## What this file is for
Lines: 1-8

This file holds the glyph table for AvlEffect, a diagram component ported from TypeScript. An effect operator gets its own glyph if it has one, else its category's glyph, else a dashed unknown mark. It is drawn in the category color over the category tint. It sits in the diagram module of the patterns crate and imports mix, tint, with_alpha, Ink and Pen from the sibling draw module, the Rgba type from the learning theme, and TextAlign from the base packet.

## Categories and colors
Lines: 9-60

effect_category is pub(crate), so only this crate sees it. It takes an operator head and returns an Option of a static str. The whole body is Some wrapped around one match on a string, so each arm is a category name. Or-patterns with a vertical bar list many operators for one category, and the last arm binds other and splits it at the slash with split_once to get a prefix. Nested pattern arms such as Some of an or-pattern pick system, control or data by prefix, and the fallback does return None. A return inside an expression exits the function early.

category_color takes the pen and a category and returns an Rgba. Each arm asks the pen for a named tone such as accent or info, and the async and system categories blend two tones with mix and a percentage.

```mermaid
flowchart LR
A[Operator head] --> B[effect_category]
B --> C[category_color]
C --> D[Pen tone]
```

## Chip and glyph
Lines: 62-104

chip draws a disc of size wide centered on a point. It derives a half-size s, looks up the category, and chooses the color with map_or_else, one closure for the unknown case and one for the known case. A known category gets a tinted filled circle, then a faint ring drawn with an Ink at 0.3 alpha, then the glyph.

glyph draws the mark alone. If a registry path string is given, it draws that as a unit path scaled about the point and returns. Otherwise own_glyph tries the operators that carry their own mark, and when it returns false a match on the category falls back to the category's mark: ui, data, communication, lifecycle and control reuse the glyph of one representative operator through the helper own, while async draws a clock, compute a neuron, system a gear, and anything else the unknown mark. The pen is passed as a mutable reference, a borrow that lets the function change it without taking ownership.

```mermaid
flowchart LR
A[glyph] --> B[Registry path]
A --> C[own_glyph]
A --> D[Category mark]
D --> E[Unknown mark]
```

## The drawn marks
Lines: 106-215

own_glyph returns a bool. Two Ink values hold stroke widths of 1.5 and 1.0. A match on the operator draws render-ui as a square with a cross, set as a zigzag polyline, emit as a dot and two arcs written as SVG path strings made with the format macro, spawn and despawn as a circle with a plus or a minus, do as a circle with a triangle, if as a diamond, and log as a pilcrow character through text_middle. Any other operator returns false, and the shared true at the end tells the caller a mark was drawn.

clock, neuron, gear and unknown are small private functions that each draw one fallback mark. gear and unknown use a dashed Ink built with a dash pattern slice.

## Tests and use
Lines: 217-359

The test module draws each operator on a pen with an identity transform and compares the debug text of the commands. It checks that eight operators with their own glyph draw distinct non-empty marks, that a registry path scales about the point, that a trait built from level JSON carries the glyph strings its data names, that operators like notify and fetch-stream take their category's mark, that an unknown operator draws a question mark, and that emit makes two curve segments.

The rest of the crate calls chip and glyph while drawing state machine diagrams. Those callers, and the TraitData type, are defined elsewhere.
