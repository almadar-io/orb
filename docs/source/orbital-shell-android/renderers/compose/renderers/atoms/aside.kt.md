## What this file is for
Lines: 1-13
aside.kt defines AsideRenderer, the Compose function for the aside pattern, a muted side note that holds other nodes. It is in generated.patterns.core under atoms, and its imports are the standard set of layout, Material 3, runtime and kotlinx JSON. The signature is the one every renderer shares, props, modifier and onEvent.

## The surface
Lines: 14-26
The function reads the palette from LocalAlmadarTheme.current, a composition local. It draws a Material Surface whose modifier carries an accessibility label from the aria-label prop through almadarLabel, a muted fill, the theme's foreground as content color and the medium shape from MaterialTheme.shapes.

```mermaid
flowchart LR
A[AsideRenderer] --> B[Surface]
B --> C[Column]
C --> D[RenderChild]
```

## Children and the crate
Lines: 27-31
Inside, a Column pads its content with the md spacing token from almadarSpaceFor and spaces children by the sm token using Arrangement.spacedBy. It then loops over props.children and calls RenderChild on each at full width. RenderChild is defined in RenderersCommon.kt and looks the child's type up in the pattern registry, so an aside can hold any pattern. The onEvent callback is only passed down; the aside has no events of its own.

The registry maps the aside name to this function, and it shows the common shape of a container atom: theme lookup, a styled surface and a loop that renders children.
