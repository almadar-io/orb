## What this file is for
Lines: 1-11
This small file renders the spacer pattern, empty room between items. It is in the atoms tier of the iOS SwiftUI renderers. SpacerAtomView holds props and onEvent and reads the theme from the environment.

## The body
Lines: 12-22
The body reads the size, default auto, and converts it to a length with AtomKit.space. Three branches follow. With size auto, the view is a plain SwiftUI Spacer, which expands to fill free space in a stack. Otherwise, if the axis prop is horizontal, the default, a Spacer gets a fixed width, and else a fixed height. Every branch is hidden from accessibility, because empty space has nothing to read.

The difference matters: an auto spacer grows as a flexible gap, while a sized one is a fixed gap along one axis.

```mermaid
flowchart LR
A[size] -->|auto| B[flexible Spacer]
A -->|sized horizontal| C[Spacer with width]
A -->|sized vertical| D[Spacer with height]
```

## The renderer
Lines: 24-31
SpacerRenderer wraps the view in AnyView and CorePatternRegistry stores it under spacer.

```mermaid
sequenceDiagram
participant Registry as CorePatternRegistry
participant Renderer as SpacerRenderer
participant View as SpacerAtomView
Registry->>Renderer: props
Renderer->>View: props onEvent
```
