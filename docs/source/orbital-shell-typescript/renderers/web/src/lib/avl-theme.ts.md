## What this file is for
Lines: 1-51
This file holds the colors, strokes, fonts and category tables of the AVL diagrams. The header states the rule: every AVL color is a theme token or a color-mix of one, so a diagram repaints when the active data-theme changes. Structure stays neutral, and saturated color is reserved for meaning, such as the focused element.

It imports the EffectOperator and EffectOperatorFamily types from core, OperatorCategory from std and THEME_SERIES from theme-color. avlTint returns a CSS color-mix string that mixes a token with transparent at a percent, and avlBlend mixes it with another color. AVL_INK, AVL_STROKE and AVL_FONT are objects with as const, which makes them readonly with literal types. AVL_INK maps names such as text, line, focus, pass and fail to CSS variables.

avlSeries returns the i-th distinct categorical color. It takes a base from THEME_SERIES by modulo, then uses the integer division to pick a band: band zero is the base, band one is blended with the text color, and band two with the canvas color, which gives darker and lighter variants.

## Atom props and state roles
Lines: 53-93
AvlBaseProps is the contract for every AVL atom: each renders an SVG group placed inside a parent svg, with optional position, color, opacity and class. StateRole is a union of four roles. STATE_COLORS is a Record from each role to a fill and a border. getStateRole takes optional flags and counts and returns initial for an initial state, terminal for a terminal one, hub when the state's transition count equals the maximum and is at least three, and default otherwise. The loose comparison to null catches both null and undefined. CONNECTION_COLORS gives the color, width and dash pattern of forward, backward, self loop and emit-listen lines.

```mermaid
flowchart LR
A[THEME_SERIES] --> B[avlSeries]
C[avlBlend] --> B
D[state flags] --> E[getStateRole]
E --> F[STATE_COLORS]
```

## Effect categories and zones
Lines: 95-190
EffectCategory is a union of eight kinds. EFFECT_CATEGORY_COLORS gives each a color and background. EFFECT_OPERATOR_CATEGORY is a Record keyed by EffectOperator, a union from core, so the compiler requires an entry for every operator and a missing or extra one is a compile error. It maps render-ui to ui, set and persist to data, emit and notify to communication, spawn to lifecycle, control forms such as if and let to control, wait to async, and the long list of program, workspace, credential, mem, gpu and other operators to system or compute.

EFFECT_FAMILY_CATEGORY does the same for operator families, the prefix before a slash. EffectZone is a union saying where an effect lands, and EFFECT_OPERATOR_ZONE and EFFECT_FAMILY_ZONE map operators and families to zones such as entity, store, bus, screen and route.

isEffectOperator and isEffectFamily are type guards that test membership with the in operator. effectCategoryOf checks the operator table first, then splits at the first slash and checks the family table, returning null for an unknown head. asEffectOperator returns the operator or null.

## Operator colors and zones
Lines: 192-226
OPERATOR_CATEGORY_COLORS is a Record from std's OperatorCategory to a color, mostly blends of theme tokens, with one entry for each std family such as math, str, array, gpu and kernel. effectZoneOf mirrors effectCategoryOf for zones. The AVL atoms and diagram components elsewhere import these helpers and tables to color states, wires and effects. The tables themselves tie this file to core's operator list: adding an operator in core makes this file fail to compile until it is mapped.
