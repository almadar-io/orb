## What this file is for
Lines: 1-14
dialog.kt defines DialogRenderer, the Compose function for the dialog pattern, a bordered, shadowed card that holds the content of a dialog. It does not open a window itself; it only draws the box. It is in generated.patterns.core under atoms and uses the standard imports plus the border modifier.

## The dialog surface
Lines: 15-28
The function reads the palette from the LocalAlmadarTheme composition local and builds a Material Surface. Its modifier adds an accessibility label from aria-label and a border drawn with almadarBorder at the container corner and standard width. The fill is the card color, the content color is the card foreground, the shape is the container shape and shadowElevation is the dialog layer from LocalAlmadarElevation, so every theme controls how deep a dialog looks.

## Content column
Lines: 29-36
Inside, a Column pads with the dialogPadding token from the density local and spaces its children by the md spacing token. It loops over props.children and draws each at full width with RenderChild from RenderersCommon.kt.

```mermaid
flowchart LR
A[DialogRenderer] --> B[Surface]
B --> C[Column]
C --> D[RenderChild]
```

Modal and drawer style patterns elsewhere in the crate decide when to show a dialog, and this atom only styles its body. The registry in another file maps dialog to it.
