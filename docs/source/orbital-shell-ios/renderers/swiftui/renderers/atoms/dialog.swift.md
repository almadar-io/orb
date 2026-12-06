## What this file is for
Lines: 1-11
This file renders the dialog pattern: a card-like panel meant to float above other content. It is in the atoms tier of the iOS SwiftUI renderers. DialogAtomView holds props and onEvent and reads the theme from the environment.

## The body
Lines: 12-25
The body makes a container shape with AtomKit.shape. A VStack, left aligned, holds AtomChildren, a helper defined elsewhere. The modifiers add the theme's dialogPadding, a full width frame, the card background, the clip shape, a standard border and the dialog elevation from the theme. The border and elevation helpers atomBorder and atomElevation are defined elsewhere.

For accessibility the view contains its children, carries the isModal trait so assistive tools treat it as a modal, and uses the aria-label prop as its label.

```mermaid
flowchart LR
A[DialogAtomView] --> B[VStack]
B --> C[AtomChildren]
A --> D[card surface]
```

## The renderer
Lines: 28-35
DialogRenderer wraps the atom in AnyView and CorePatternRegistry stores it under dialog. Opening and closing is not handled here: the dialog only draws its panel, and the slot renderers that present it are defined elsewhere.

```mermaid
sequenceDiagram
participant Registry as CorePatternRegistry
participant Renderer as DialogRenderer
participant View as DialogAtomView
Registry->>Renderer: props modifier onEvent
Renderer->>View: props onEvent
```
