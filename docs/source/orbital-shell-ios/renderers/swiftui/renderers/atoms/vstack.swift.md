## What this file is for
Lines: 1-13
This tiny file defines the vstack pattern for the iOS shell as a thin alias over the generic stack renderer. It is in the atoms tier of the SwiftUI renderers. It has one function, VstackRenderer, marked with the ViewBuilder attribute, which takes props, an optional modifier view and an escaping onEvent closure and returns an AnyView.

The body does not draw anything itself. It calls StackRenderer from stack.swift after merging two overrides into the props with the merging method defined in RenderersCommon.swift: the direction is forced to vertical, and the action is copied from the props as a string. The merging method makes a new dictionary, so the original props are untouched.

A vertical stack and the generic stack therefore share one implementation and differ in one forced value, so there is no second copy of the layout code. The sibling file hstack.swift does the same with a horizontal direction.

```mermaid
flowchart LR
A[VstackRenderer] -->|direction vertical| B[StackRenderer]
```

## How the crate uses it
Lines: 13-13
CorePatternRegistry maps the name vstack to VstackRenderer. Container renderers reach it through RenderChild, like every other pattern.

```mermaid
flowchart LR
A[CorePatternRegistry] --> B[VstackRenderer]
B --> C[merging]
C --> D[StackRenderer]
```
