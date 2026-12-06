## What this file is for
Lines: 1-13
This very small file renders the textarea pattern, a multi line text field. It is in the atoms tier of the iOS SwiftUI renderers. TextareaAtomView holds props and onEvent and has no state of its own. Its body returns AtomTextEntry from AtomKit.swift with multiline set to true, the changeEvent from the onChange prop and the submitEvent from the action prop.

All the real work, the State, the echo handling, the focus handling and the label frame, lives in AtomTextEntry, so the textarea differs from a single line input by one argument. InputAtomView in input.swift calls TextareaRenderer for its textarea type, and calls AtomTextEntry directly with multiline false for text types. That is how two patterns share one implementation without a second copy.

```mermaid
flowchart LR
A[TextareaAtomView] -->|multiline true| B[AtomTextEntry]
C[InputAtomView] -->|multiline false| B
```

## The renderer
Lines: 15-22
TextareaRenderer wraps the view in AnyView and CorePatternRegistry stores it under textarea.

```mermaid
sequenceDiagram
participant Input as InputAtomView
participant Renderer as TextareaRenderer
participant Entry as AtomTextEntry
Input->>Renderer: props
Renderer->>Entry: multiline true
```
