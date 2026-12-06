## What this file is for
Lines: 1-12
This file renders the form section header molecule, the title bar that opens a section of a form and can collapse it. It is in the iOS shell's SwiftUI renderers, molecules tier.

FormSectionHeaderMoleculeView is a struct conforming to View, with props, an onEvent closure, and the theme from the environment.

## The body: a box with an accent edge
Lines: 11-34
The body reads hasErrors and isComplete flags and creates a rounded rectangle shape from the container radius token. It then delegates to BoxRenderer with props that set padding, a muted background, a border, large rounding, full width, and an action taken from the onToggle prop. A single child, produced by the row function, fills the box.

Modifiers then decorate the result. An overlay aligned to the leading edge draws a primary colored rectangle as an accent strip with the heavy border width. The view is clipped to the shape, and marked as an accessibility container. The idea shown is composition: the molecule builds a node tree and lets an existing atom renderer draw it.

```mermaid
flowchart LR
A[Props] --> B[BoxRenderer]
B --> C[Row node]
B --> D[Accent strip]
```

## Building the row
Lines: 36-68
The private function row returns an AnyCodable node tree, not a view. It builds a lead array. An icon is added when the icon prop is set. Then an error icon is chosen if hasErrors, else a success check icon if complete, using if else if so errors take priority.

Titles are a subheading typography node, plus a muted caption when a subtitle exists, wrapped in a vertical stack. A trail array holds an optional badge, whose variant is danger, success, or the prop value in that priority order, and a chevron when onToggle is set, pointing right when collapsed and down otherwise.

The final return is a horizontal stack with justify between, containing the lead group on the left and the trail group on the right. The helper AtomKit.node, defined elsewhere, builds each node from a type name and a dictionary literal.

```mermaid
stateDiagram-v2
[*] --> Normal
Normal --> Error : hasErrors
Normal --> Complete : isComplete
Error --> [*]
Complete --> [*]
```

## The public renderer
Lines: 71-78
FormSectionHeaderRenderer is the ViewBuilder entry point returning AnyView. It takes props, an unused modifier and an escaping onEvent closure. The shell's registry, defined elsewhere, calls it for the form section header pattern.
