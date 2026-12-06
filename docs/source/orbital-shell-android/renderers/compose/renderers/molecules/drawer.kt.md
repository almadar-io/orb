## What this file is for
Lines: 1-41

This file renders a drawer on Android as an inline side panel: an optional title with a close button, scrolling child content and an optional footer. It is a molecule renderer in the Compose shell, with props as JSON, a Modifier and an onEvent callback.

DrawerRenderer reads the title node from the root object. hasTitle is true only when the title exists, is not a JSON null and is not an empty string, written as a boolean expression that uses smart casts after is checks. It reads the close event and decides to show the close button only when the prop allows it and an event is named.

The maximum width comes from a chain. A width like 320px is parsed with removeSuffix and toFloatOrNull and turned into a Dp. Otherwise full width, or a screen narrower than the small breakpoint, gives Dp.Infinity, and the rest go through a when over the names sm, lg and xl with a default. The elvis operator and let make the whole chain one expression. The footer node and a left or right position are read too.

```mermaid
flowchart LR
A[width prop] --> B[px number]
A --> C[full or narrow screen]
A --> D[named size]
B --> E[cap]
C --> E
D --> E
```

## The panel
Lines: 42-83

If isOpen is false, an empty Box is drawn. Otherwise a Box aligns the panel to the start or end, and a Material Surface draws it with a rectangular shape, theme colors and a border. A header Row shows when there is a title or a close button: the title is drawn by AlmadarNode, which can draw any node, or a flexible Spacer takes its place, and the close button sends the close event. A divider follows.

The body is a Column limited to the screen height, with scrolling and padding. It draws the children with RenderChild. If a footer exists and is not a JSON null, a divider and a muted Box hold it.

```mermaid
sequenceDiagram
User->>Close button: tap
Close button->>onEvent: closeEvent
Host->>Drawer: isOpen false
```

The host decides when the drawer is open; the renderer does not animate or hide itself. The pattern registry, defined elsewhere, maps the pattern name to this function.
