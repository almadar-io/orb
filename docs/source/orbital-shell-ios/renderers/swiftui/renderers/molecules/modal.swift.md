## What this file is for
Lines: 1-19
This file renders the modal molecule, a dialog with a title bar, a close button, a body and an optional footer. It is part of the iOS shell's SwiftUI renderers in the molecules tier.

ModalMoleculeView is a struct conforming to View. Besides props and onEvent it has an optional content AnyView, which the doc comment explains is for a host that composes the body in SwiftUI rather than as nodes. It reads the theme and the horizontalSizeClass from the environment, which says whether the screen is compact. The init gives content a default of nil.

## The body
Lines: 20-59
The body renders only when isOpen is true, which defaults to true. It builds framedContent as a VStack with up to three parts. A header row with an h4 title and a close button appears when there is a title or showCloseButton is on, followed by a divider. The body area holds the child nodes and the optional content, padded with the dialog padding token. A footer slot, with a divider above it, appears when a footer prop exists.

The framed content is then placed in a ViewThatFits, which tries the first child and falls back to the second if it does not fit. The first applies a minimum width floor and the second none.

```mermaid
flowchart LR
A[Title bar] --> B[Divider]
B --> C[Children and content]
C --> D[Footer]
D --> E[Framed card]
```

## Framing the dialog
Lines: 61-74
The generic framed function takes any view and an optional width floor. A full flag is true for the full-screen look or the full size. The view gets a min and max width, a surface image, a card background, a backdrop, a clip to a rounded rectangle with zero radius when full, a border overlay, the dialog shadow, an enter animation through AlmadarSurfaceEnter, and the modal accessibility trait. Each modifier wraps the result of the one before.

```mermaid
stateDiagram-v2
[*] --> Hidden
Hidden --> Shown : isOpen
Shown --> Hidden : closeEvent
```

## Sizes
Lines: 76-97
Two computed properties map the size prop to numbers. widthFloor returns a minimum width for sm, lg, xl and md, and nil for full, for compact screens, or for any look other than centered-card. The width property does the same for a maximum width and returns infinity when unconstrained. The constants come from AlmadarSizes, defined elsewhere.

## The public renderer
Lines: 99-106
ModalRenderer is the ViewBuilder entry returning AnyView. The shell's renderer registry, defined elsewhere, calls it, and other Swift hosts can construct ModalMoleculeView directly with the content argument.
