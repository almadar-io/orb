## What this file is for
Lines: 1-12
This file renders the form layout molecule, a vertical stack of form sections with optional dividers between them. It is part of the iOS shell's SwiftUI renderers, in the molecules tier of grouped containers styled by tokens only.

FormLayoutMoleculeView is a struct conforming to View. It stores props, an onEvent closure, and reads the theme from the environment, where a property wrapper supplies the value injected higher in the view tree.

## The body
Lines: 12-30
The body gets the child nodes with AtomKit.nodes, a helper defined elsewhere, and reads the dividers flag with a default of true. A leading aligned VStack holds a ForEach over the child indices.

For every child after the first, when dividers are on, it draws a nested VStack with a border colored line whose height is the standard border token, followed by the child with top padding. Other children are drawn directly through RenderChild, which turns a node back into a view and forwards events. Using a color as a view is possible because SwiftUI Color conforms to View.

The stack stretches to full width, left aligned, and is marked as an accessibility container so assistive tools treat it as one group.

```mermaid
flowchart LR
A[Children] --> B[First child]
A --> C[Later children]
C --> D[Divider line]
D --> E[RenderChild]
```

## The public renderer and use
Lines: 32-39
FormLayoutRenderer is a ViewBuilder function returning AnyView, the type erased wrapper. It takes props, an unused modifier, and an escaping closure for events. The renderer table elsewhere in the shell calls it for the form layout pattern, and each child it draws goes back through the shell's generic child renderer, so layouts nest.

```mermaid
sequenceDiagram
participant T as Renderer table
participant F as FormLayoutRenderer
participant C as RenderChild
T->>F: props
F->>C: each child node
```
