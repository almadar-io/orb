## What this file is for
Lines: 1-13
center.kt defines CenterRenderer, the Compose function for the center pattern, which centers its children on one or both axes. It is in generated.patterns.core under atoms and uses only the standard imports. The signature is the common renderer one.

## Sizing and alignment
Lines: 14-30
The function reads two booleans, horizontal and vertical, both true by default. A var named sized starts as an empty Modifier and grows by reassignment: it fills the width when fullWidth is set or inline is not set, and it fills the height when fullHeight is set. A Modifier is an immutable chain, so each call returns a new value.

The alignment comes from a when expression with no subject, each branch a boolean condition. Both axes give Alignment.Center, horizontal only gives TopCenter, vertical only gives CenterStart, and neither gives TopStart. Alignment values are what a Box uses to place its content.

```mermaid
flowchart LR
A[horizontal] --> C[alignment]
B[vertical] --> C
C --> D[Box]
```

## Drawing the children
Lines: 31-35
nodes holds the children. A Box with the incoming modifier, the sized modifier and an accessibility label from aria-label draws them with contentAlignment set to the chosen alignment. Each child goes through RenderChild with a plain Modifier, so the child keeps its natural size and the Box centers it.

The registry in another file maps center to this function. It is one of the layout atoms, the smallest in the folder, and it relies on RenderChild from RenderersCommon.kt and almadarLabel from AtomKit.kt.
