## What this file is for
Lines: 1-21
This file defines AvlEffect, the SVG atom that draws an effect in the Almadar Visual Language as a small glyph for its operator, with an optional colored background and label. It belongs to the behavioral primitives tier. After the use client directive it imports React, a logger, the EffectOperator type from core, getStdOperatorMeta from the std registry, and from the avl-theme library the effect color table, asEffectOperator, effectCategoryOf and the base types.

AvlEffectProps extends AvlBaseProps and adds a required effectType string, which is whatever operator text appears in a program such as set, emit or an llm call, a size, a label and a showBackground flag. A type alias Glyph describes a function from position, scale and color to a React node.

## Drawing the head icons
Lines: 22-108
headIcon takes an EffectOperator and returns an icon node or null. It is a switch over the operator. Each case returns an SVG group or shape built from the position and scale: a grid for render-ui, a pencil outline for set, an antenna with arcs for emit, a circle with a plus for spawn, a circle with a minus for despawn, a circle with a play triangle for do, a diamond for if, and a paragraph sign in serif text for log. A comment names the symbol for each. The default case returns null. A switch over a string union lets the compiler check the cases against the operator type. The shapes use template literals to build path data with arithmetic on the scale.

## Category glyphs
Lines: 109-150
Four constants of type Glyph draw a clock, a neuron, a gear and an unknown mark, the last as a dashed circle with a question mark. CATEGORY_GLYPH is a Record keyed by EffectCategory, so the compiler requires an entry for every category. The ui, data, communication, lifecycle and control categories reuse head icons by calling headIcon with a representative operator, async uses the clock, compute the neuron, and system the gear.

## Choosing an icon
Lines: 151-175
effectIcon decides what to draw for an operator text, in order of preference. First it asks the std registry for the operator's metadata and, if a visual glyph path exists, draws that path with a translate and scale transform and a non-scaling stroke. Next it tries to treat the text as a known effect operator and use its own head icon. Next it falls back to the category glyph from effectCategoryOf. Last it logs an error through the logger and draws the unknown mark. Optional chaining reads the nested field safely. The order puts data from the registry before hand-drawn icons, so new operators get icons without code changes here.

```mermaid
flowchart LR
A[effectType] --> B[Registry glyph]
B -->|none| C[Head icon]
C -->|none| D[Category glyph]
D -->|none| E[Unknown mark]
```

## The component
Lines: 176-220
AvlEffect destructures its props with defaults, including a size of 8 and showBackground false. It looks up the category and its color pair, and uses the category color for the icon only when the background is shown. When it is, it draws two circles behind the icon, a filled one and a faint outlined one. It then calls effectIcon and, if a label is given, draws centered text below the icon. The displayName line ends the file.

## How the crate uses it
Lines: 220-220
The atoms index re-exports AvlEffect and the AVL entry exports it. Transition and effect chip molecules draw it. The registry and theme helpers are defined elsewhere.
