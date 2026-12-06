## What this file is for
Lines: 1-60
This file renders the skeleton pattern, gray shimmering placeholders shown while data loads. Unlike most renderers it does not use the registry at all. It builds the elements itself with small helper functions, and it ignores the view and registry arguments.

PULSE is the shimmer class. gap_class maps a gap name to a class. stack builds a flex div with a direction, gap and children, and vstack and hstack call it with flex-col or flex-row. block makes one gray box, line makes a block of height four, and grid makes a CSS grid with an auto fit template. The children parameter has the type Element, so a function can take a ready made piece of the tree as an argument, which is how these helpers nest.

```mermaid
flowchart LR
A[block and line] --> B[vstack and hstack]
B --> C[header table form card]
C --> D[render_variant]
```

## Shapes built from helpers
Lines: 61-200
header, table, form, card, text, list, grid_cards, stats and detail each return a typical placeholder shape. They are built by nesting the helpers inside rsx blocks. Loops such as for _ in 0..columns repeat a piece, and the underscore says the index is unused. In table and list the last row skips its bottom border by testing row + 1 < rows. The detail shape calls grid with a Some(3) column limit and text, so shapes can reuse each other.

## Choosing a variant
Lines: 201-245
dimension reads a count from the props with get_number_or and clamps it at zero. variant_of returns a variant name from a string or from a variant field, defaulting to text. render_variant matches the name against header, table, list, grid, detail, stats, form and card, and the default is text. The rows closure takes a default and calls dimension, so each arm picks its own default count.

render_node handles a tree: if the node has a stack array, it renders each child recursively inside a vertical stack. A function that calls itself needs no special syntax in Rust. Otherwise it takes the shape field, or the node itself, and renders the variant.

```mermaid
stateDiagram-v2
[*] --> None : spec is none
[*] --> Tree : spec has stack
[*] --> Variant : spec or props
```

## The renderer
Lines: 246-300
The impl of DioxusPatternRenderer names the pattern skeleton. render returns an empty rsx if the spec is the string none. The label comes from aria-label or a translation of loading. A match decides the content: a tree spec, any other spec, or the plain props as a variant. The outer div has role status, aria-busy true, the label and a data-skeleton attribute with the variant name, which helps screen readers and tests. A tree also gets the class almadar-awaiting-skeleton.

## How the crate uses it
Lines: 300-300
The registry maps skeleton to this renderer, and other renderers can show it as a loading placeholder. The cn helper and BOX_ATOM_BASE are defined in the renderer module.
