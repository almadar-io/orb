## What this file is for
Lines: 1-39

This file renders the container pattern on Android: a centered column with a maximum width and horizontal padding that holds child nodes. It is a molecule renderer in the Compose shell, with props as JSON, a Modifier and an onEvent callback.

ContainerRenderer reads the size from maxWidth, then size, defaulting to lg. A when expression maps the name to a Dp value: sm, md, xl and 2xl map to breakpoint tokens, xs to a size token, full to Dp.Infinity and everything else, including lg, to the large breakpoint. Dp.Infinity means no cap, since widthIn with an infinite maximum does not limit the width.

The padding is read as a token name. The nested when uses a binding in its subject, val token equals props.string, and lists the allowed names xl, lg, sm and none in one branch that returns the token itself. Any other string, including md, falls to md. This keeps an unknown name from reaching the spacing function.

```mermaid
flowchart LR
A[maxWidth or size] --> B[cap]
C[padding] --> D[token]
B --> E[Column]
D --> E
```

## The layout
Lines: 31-39

A Box fills the width and carries an accessibility label. Its content alignment is the top center unless the center prop is false, in which case it is the top start. Inside is a Column limited to the cap with widthIn and filling the width up to it, with horizontal padding. The children come from props.children and are each drawn with RenderChild, defined elsewhere, filling the width.

The container does not scroll, has no state and sends no events. The pattern registry, defined elsewhere, maps the pattern name to this function, and other layout molecules use it to bound page width.

```mermaid
sequenceDiagram
Parent->>ContainerRenderer: props with children
ContainerRenderer->>RenderChild: each child
RenderChild->>ContainerRenderer: drawn node
```
