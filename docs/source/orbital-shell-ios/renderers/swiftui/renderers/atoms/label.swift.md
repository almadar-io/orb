## What this file is for
Lines: 1-10
This small file renders the label pattern, the text that names a form field. It is in the atoms tier of the iOS SwiftUI renderers. LabelAtomView holds props and onEvent and reads the theme from the environment.

## The body
Lines: 11-23
The body takes the text from the text prop, or, when empty, joins the children that can be turned into strings. The compactMap method keeps only the non-nil results of AtomKit.scalar, and joined concatenates them. An HStack shows the text and, when the required prop is true, a red asterisk hidden from accessibility.

The font is small and bold, and the color is the foreground. For accessibility the children are combined into one element and the label reads the text followed by the word required, so screen readers get the meaning that the visible star carries.

```mermaid
flowchart LR
A[LabelAtomView] --> B[text]
A -->|required| C[asterisk]
```

## The renderer
Lines: 26-33
LabelRenderer wraps the view in AnyView and CorePatternRegistry stores it under label.

```mermaid
sequenceDiagram
participant Registry as CorePatternRegistry
participant Renderer as LabelRenderer
participant View as LabelAtomView
Registry->>Renderer: props
Renderer->>View: props onEvent
```
