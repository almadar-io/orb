## What this file is for
Lines: 1-35

This file defines AvlGlyph, one AVL notation symbol drawn on its own in a framed svg with a caption. The header says it is the single render-ui surface for every AVL atom, used in legends, docs callouts and keys. It sits in the avl molecules folder of the web renderer.

The imports are A11yProps from the core package, React hooks useLayoutEffect, useRef and useState, Box, Typography, useTranslate and domPassthrough from the renderer core, all eighteen atom components, the FieldType and EntityPersistence types from the core package and the OperatorCategory type from std. Types imported with the type keyword vanish at build time.

## The list of kinds
Lines: 36-65

AVL_GLYPH_KINDS is an array of eighteen strings ending with as const, so TypeScript treats it as a readonly tuple of literals. AvlGlyphKind is derived from it with typeof on the array and an index by number, which gives the union of all the literals. That way the list and the type cannot drift apart: one source gives both a runtime value and a type.

AvlGlyphProps extends two things: Omit of React.AriaAttributes without the keys of A11yProps, and A11yProps itself. Omit removes named keys from a type, so the interface takes the core package's accessibility props and the remaining ARIA attributes without conflict. The fields are kind, an optional label, effectType, fieldType, persistence, namespace, size, showCaption and className, each with a documented default.

## The symbol switch
Lines: 66-92

HEIGHT maps the four sizes to pixel heights and is as const; PAD is six. Symbol is a function component whose props type is made with Pick on the glyph props, choosing only the fields it needs. It has a switch on kind with one case for each of the eighteen kinds, each returning the matching atom with fixed demonstration sizes. Variants use the nullish operator to fall back to defaults such as set, string, persistent and arithmetic. The switch covers the whole union, so there is no default and the return type holds.

```mermaid
flowchart LR
A[AVL_GLYPH_KINDS] --> B[AvlGlyphKind]
B --> C[Symbol switch]
C --> D[18 atoms]
```

## Measuring and framing
Lines: 93-123

AvlGlyph destructures its props and gathers the rest into a variable called rest. It makes a variant object from the four variant fields, gets t from useTranslate, a ref to the svg group, and state for the box. useLayoutEffect runs after the DOM is updated and before paint. It reads the group's bounding box with getBBox, after checking that the function exists, and if the size is positive it stores the box padded by six pixels on each side. The dependency list names the kind, label and variants, so it measures again when any of them change. This is how the svg frames itself to whatever atom is drawn.

The return is a Box with test attributes and the rest spread through domPassthrough, which filters props for the DOM. The svg height comes from the size, the width from the aspect ratio of the measured box, and the view box from the box. It has role img and an aria label from the label or a translation key. The group holds the Symbol. If showCaption is true, a caption shows the label or the translated kind name. The last line sets displayName.

## How the crate uses it
Lines: 122-123

The file exports AVL_GLYPH_KINDS, the kind type, the props and the component. Who renders glyphs, such as a legend, is defined elsewhere.
