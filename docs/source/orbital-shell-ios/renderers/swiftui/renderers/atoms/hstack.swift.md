## What this file is for
Lines: 1-13
This tiny file defines the hstack pattern for the iOS shell as a thin alias over the generic stack renderer. It is in the atoms tier of the SwiftUI renderers. It has one function, HstackRenderer, marked with the ViewBuilder attribute, which takes props, an optional modifier view and an escaping onEvent closure and returns an AnyView.

The body does not draw anything itself. It calls StackRenderer, defined in stack.swift, after merging two overrides into the props with the merging method from RenderersCommon.swift: the direction is set to horizontal, and the action is copied from the props as a string value. The merging method builds a new dictionary, so the original props stay unchanged.

So a horizontal stack and the generic stack share one implementation and differ only in a forced direction. That avoids a second copy of the layout code, in line with the rule that a mechanism has one owner.

```mermaid
flowchart LR
A[HstackRenderer] -->|direction horizontal| B[StackRenderer]
```

## How the crate uses it
Lines: 13-13
CorePatternRegistry maps the name hstack to HstackRenderer. The sibling file vstack.swift does the same with a vertical direction.

```mermaid
flowchart LR
A[CorePatternRegistry] --> B[HstackRenderer]
B --> C[merging]
C --> D[StackRenderer]
```
