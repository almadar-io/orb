## What this file is for
Lines: 1-13

This file renders the flex pattern on Android by translating CSS flexbox style props to the stack pattern. It is a molecule renderer in the Compose shell, with props as JSON, a Modifier and an onEvent callback, and like the feature grid it only converts props and delegates.

## Translating flex props to a stack
Lines: 14-38

FlexRenderer reads the direction, wrap and align props with web defaults: row, nowrap and stretch. It calls StackRenderer, defined elsewhere, with a props object built by almadarJson. The direction becomes vertical when it starts with col and horizontal otherwise. The reverse flag is true when the direction ends with reverse. Wrap is true for any value other than nowrap. Alignment passes through, except baseline, which becomes start because the stack has no baseline mode, so this renderer quietly maps one web value to a nearest neighbor. Justify defaults to start and gap to none. The accessibility label, the source trait and the children are passed through, with the children read as the raw JSON field from the root object.

The Modifier decides the width. If the inline prop is set, the Modifier is used as is; otherwise it fills the width, which matches how a block level flex container behaves on the web.

```mermaid
flowchart LR
A[FlexRenderer] --> B[StackRenderer]
B --> C[children]
```

```mermaid
sequenceDiagram
Props->>FlexRenderer: direction wrap align
FlexRenderer->>StackRenderer: vertical or horizontal plus flags
StackRenderer->>Children: layout
```

The pattern registry, defined elsewhere, maps the pattern name to this function.
