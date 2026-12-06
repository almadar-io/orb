## What this file is for
Lines: 1-14
divider.kt defines DividerRenderer, the Compose function for the divider pattern, a thin line that can be horizontal, vertical or horizontal with a centered label. It is in generated.patterns.core under atoms. It uses the standard imports and the shared renderer signature.

## Reading the theme
Lines: 15-23
The function reads the optional label, the line color from the palette's border color, and the thickness from the theme's borderHairline. Both come from composition locals, so a theme can change every divider without touching this file.

## Three shapes
Lines: 24-40
An if, else if and else chain picks the shape. When orientation is vertical, it draws a VerticalDivider filling the height. When a label exists, a Row aligns its items to the center and draws a HorizontalDivider with weight 1, then the label in the xs type and the muted color with horizontal padding, then a second weighted divider, so the label sits between two equal lines. Otherwise it draws a plain HorizontalDivider across the full width.

The weight modifier divides the leftover width among children in proportion, here one to one, which keeps the label centered.

```mermaid
flowchart LR
A[orientation] --> B[Vertical divider]
A --> C[label set]
C --> D[Line text line]
C --> E[Plain line]
```

AtomKit.kt calls this renderer through its AlmadarDivider wrapper, which maps a vertical flag and a label onto these props, and the registry maps divider here.
