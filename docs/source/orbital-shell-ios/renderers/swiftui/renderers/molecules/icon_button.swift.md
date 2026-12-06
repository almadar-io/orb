## What this file is for
Lines: 1-9
This file renders the icon button molecule, a compact button that shows only an icon. It is part of the iOS shell's SwiftUI renderers, in the molecules tier.

IconButtonMoleculeView is a struct conforming to View with props and an onEvent closure. It has no theme of its own, because it delegates to the shared ButtonRenderer.

## Building the button props
Lines: 10-25
The body creates a mutable dictionary named values with var. It defaults the variant to ghost and the size to small, copies the icon, uses the label prop as the aria-label, and copies disabled, isLoading and action. Two conditional additions follow: an href is added only when non empty, and an actionPayload only when present, using if let.

The body then returns ButtonRenderer with child props from AtomKit.child, defined elsewhere, and attaches an accessibilityLabel from the label so screen readers speak a name for an icon only control. The explicit return is needed because the body contains statements before the final expression.

```mermaid
flowchart LR
A[Props] --> B[Values dict]
B --> C[ButtonRenderer]
C --> D[Accessibility label]
```

## The public renderer
Lines: 27-34
IconButtonRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The renderer registry elsewhere in the shell calls it for the icon button pattern.

```mermaid
sequenceDiagram
participant R as IconButtonRenderer
participant M as IconButtonMoleculeView
participant B as ButtonRenderer
R->>M: props
M->>B: mapped props
```
