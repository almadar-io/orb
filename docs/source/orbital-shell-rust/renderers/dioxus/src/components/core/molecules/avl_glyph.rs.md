## What this file is for
Lines: 1-33
This file renders the avl-glyph pattern, a small SVG symbol for one kind of building block of an Orbital program, such as an entity, a trait, a state or an operator. The header says the file is generated from a template, so edits belong there. It sits in the core molecules folder of the Dioxus renderer crate.

AvlGlyphRenderer is a unit struct with a NAME constant. The render method takes the entity argument by name but ignores the view and registry. It starts by merging the base class with the caller classes.

## Two nested shape functions
Lines: 34-124
Inside render the file declares two inner functions, field_shape and effect_icon. A function defined inside another function is private to it and cannot capture its variables, which fits here because both are pure lookups. Each takes a string slice and matches it to an rsx block of SVG elements, returning an Element.

field_shape draws a different shape per field type: a circle for text kinds, a triangle for numbers, a square for booleans, a diamond for dates, a ring for enums, three lines for arrays, two circles for relations, and a hexagon by default. Several names share an arm with the bar. effect_icon does the same for effect kinds such as render-ui, set, persist, fetch, emit, navigate, call-service, spawn, despawn, do, if and log, with a dashed question mark circle for unknown kinds.

```mermaid
flowchart LR
A[kind string] --> B[field shape]
A --> C[effect icon]
B --> D[rsx svg]
C --> D
```

## Reading props and captions
Lines: 125-181
The props kind, label, persistence, effectType, fieldType, namespace and size are read with defaults. The size match sets the height in pixels. The caption is the label or a fixed name for each kind, in a match whose result calls to_string, which works because the match is an expression that yields a string slice.

Persistence picks a dash pattern and a stroke width for rings. The namespace picks a color variable for operators. The reference text and its radius are computed from the character count, with f64 max keeping a minimum size.

## The big kind match
Lines: 182-328
A single match on the kind returns a tuple of five values: the view box origin, its width and height, and the shape Element. Each arm gives the numbers and an rsx block drawing that kind, for example a rounded rectangle for application, a circle for orbital, a ring with four ticks for entity, an ellipse for trait, a lightning bolt path for event, and a rounded box with text for operator. Arms for effect and fieldType call the inner functions. The underscore arm gives a default box and an empty rsx.

Returning a typed tuple from a match keeps the geometry and drawing for each kind side by side.

```mermaid
stateDiagram-v2
[*] --> KindMatch
KindMatch --> Shape : known kind
KindMatch --> Default : unknown kind
Shape --> Svg
Default --> Svg
```

## Final markup
Lines: 329-343
The width is the height scaled by the aspect ratio of the view box. The svg gets a class, a style that colors operators, a view box string, role img and an aria-label from the caption. A caption span shows when showCaption is true. The registry, defined elsewhere, selects this renderer for avl-glyph specs, and other AVL patterns can nest it.

```mermaid
sequenceDiagram
participant R as Renderer
participant M as Kind match
participant S as SVG
R->>M: kind and props
M-->>R: view box and shape
R->>S: svg with caption
```
