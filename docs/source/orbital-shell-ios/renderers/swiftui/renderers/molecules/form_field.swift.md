## What this file is for
Lines: 1-21
This file renders the form field molecule: a label, an input child, and a hint or error line. It belongs to the iOS shell's SwiftUI renderers in the molecules tier.

FormFieldMoleculeView is a struct that conforms to View, holding props and an onEvent closure. It has no theme of its own, because it builds a node tree and hands it to the existing StackRenderer, which does the layout. The body calls StackRenderer with child props from AtomKit.child, a helper defined elsewhere, setting a vertical direction, an extra small gap, stretch alignment and a children array. Composition by reuse is the idea here: a molecule built from atoms rather than raw views.

## Building the child nodes
Lines: 23-35
The private computed property nodes returns an array of AnyCodable nodes. It starts with a label node carrying the label text and the required flag, made with AtomKit.node. It appends the field's own children, the real input.

Then an if else if picks at most one message. An error becomes a caption typography node colored error. If there is no error but there is a hint, a muted caption is added instead. Swift's var allows the array to be mutated as it grows, while the let constants error and hint are fixed. Errors therefore replace hints rather than stack with them.

```mermaid
flowchart LR
A[Label node] --> B[Input children]
B --> C[Error caption]
B --> D[Hint caption]
```

## The public renderer
Lines: 37-44
FormFieldRenderer is a ViewBuilder function that takes props, an optional modifier, and an escaping onEvent closure, and returns the view wrapped in AnyView. The modifier is unused. The shell's renderer registry, defined elsewhere, maps the form field pattern name to this function.

```mermaid
sequenceDiagram
participant R as FormFieldRenderer
participant M as FormFieldMoleculeView
participant S as StackRenderer
R->>M: props
M->>S: stack props with nodes
```
