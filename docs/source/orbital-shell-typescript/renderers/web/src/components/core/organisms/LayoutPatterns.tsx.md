## What this file is for
Lines: 1-40
LayoutPatterns holds pattern wrappers for layout primitives. The header says they let the pattern system render nested patterns through a children prop. It imports Box and its prop types, Spacer, and Divider with its variant and orientation types from the renderer's core barrel, and the UiError type.

LayoutPatternProps is a base interface with children, className, style, and the framework injected loading, error and entity props. Nothing in this file uses it directly in the wrappers below.

## BoxPattern
Lines: 42-89
BoxPatternProps extends BoxProps and adds short aliases p, m and radius for padding, margin and rounded, plus the injected loading, error and entity props. The comment says the wrapper must forward the whole Box surface, such as theme data, padding, fullHeight and action, so the pattern's declared props reach the atom. Only the injected props and the legacy aliases are translated.

BoxPattern uses object destructuring with a rest element. The injected props are bound to names that start with an underscore, so they are removed from the rest and never reach the DOM. It renders Box with padding, margin and rounded each set to the full name when present, or to its alias otherwise, using the nullish coalescing operator. The rest object is spread after them.

## SpacerPattern
Lines: 91-130
SpacerPatternProps has a size union that includes the string flex. With flex, SpacerPattern returns the Spacer atom. Otherwise it looks up a CSS length in a Record from size to rem values and renders an empty Box with that width and height and no shrinking.

## DividerPattern
Lines: 132-188
DividerPatternProps has an orientation, variant, colour token, spacing and the common props. DividerPattern holds two lookup tables of Tailwind classes: vertical margins for horizontal dividers and horizontal margins for vertical ones. It passes the orientation, variant and the matching spacing class to Divider. The colour token is accepted in the props but is not used by the function.

```mermaid
flowchart LR
A[BoxPattern] --> B[Box]
C[SpacerPattern] --> D[Spacer]
E[DividerPattern] --> F[Divider]
```

## The registry
Lines: 190-199
LAYOUT_PATTERNS maps the pattern names box, spacer and divider to their components, with as const making it a readonly object of literals. The pattern renderer that looks these up is defined elsewhere in the shell.
