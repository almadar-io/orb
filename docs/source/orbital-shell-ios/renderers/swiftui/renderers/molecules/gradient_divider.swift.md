## What this file is for
Lines: 1-20
This file renders the gradient divider molecule, a thin horizontal rule that fades in and out. It lives in the iOS shell's SwiftUI renderers under molecules, the tier of token styled containers.

GradientDividerMoleculeView is a struct conforming to View. Unlike its siblings it has no onEvent closure, because a divider never emits events. It holds props and reads the theme from the environment.

The body reads an optional color string. If it is empty the center color is the theme's primary, otherwise AtomKit.cssColor, defined elsewhere, resolves the name. A Rectangle is filled with a LinearGradient running leading to trailing, going from clear to the center color and back to clear. Its height is the standard border width token, it stretches to the full width, and it is hidden from accessibility.

```mermaid
flowchart LR
A[Color prop] --> B[Center color]
B --> C[Gradient fill]
C --> D[Rectangle]
```

## The public renderer
Lines: 21-28
GradientDividerRenderer is the ViewBuilder entry returning AnyView. Its signature matches the other renderers, with props, an optional modifier and an escaping onEvent, so the shell's registry can treat them alike, but it passes only props to the view. The registry that calls it is defined elsewhere.

```mermaid
sequenceDiagram
participant R as Registry
participant F as GradientDividerRenderer
participant V as MoleculeView
R->>F: props
F->>V: props only
```
