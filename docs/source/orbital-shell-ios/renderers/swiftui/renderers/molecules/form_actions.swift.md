## What this file is for
Lines: 1-13
This file renders the form actions molecule, the row or column of buttons at the bottom of a form. It is part of the iOS shell's SwiftUI renderers in the molecules tier, which the header comment describes as a grouped container styled by tokens only.

FormActionsMoleculeView is a struct conforming to View. It holds props, the onEvent closure, and the theme read from the environment. Two private computed properties derive state from props. The first, segmented, is true when the variant is segmented or toggle, using an array literal and its contains method. The second, look, reads the look string and defaults to right-aligned-buttons.

## The body and its look variants
Lines: 14-33
The body picks a gap, which is zero when segmented so the buttons touch, and a theme spacing token otherwise. It builds content as a Group holding either a VStack or an HStack according to the orientation prop. Both branches use the same buttons property.

If look is floating-bar, the content is padded, filled with the card color, clipped to a rounded rectangle, given the toast elevation shadow and marked as an accessibility container. Otherwise only the accessibility container marker is applied. Because the body returns different view types, SwiftUI's body is implicitly a view builder, which is why the if else works here.

```mermaid
flowchart LR
A[Props] --> B[Orientation]
B --> C[Buttons]
C --> D[Floating bar]
C --> E[Plain content]
```

## Choosing which buttons to show
Lines: 35-64
The buttons property is a ViewBuilder and chooses between three sources in priority order. Children win if any exist and are rendered through AtomChildren. Otherwise filters, if present, become ghost buttons whose action is the shell's local event marker, so they never reach the runtime. Otherwise secondary actions are mapped to ghost and the primary action to primary, joined into an array of tuples.

The collapsed flag is true for the dropdown-menu and command-palette-trigger looks, and in that case only the first item is kept with prefix(1). Array(...prefix) copies a slice into a real array. Each action goes through AtomKit.actionProps, defined elsewhere, which builds the button props from an action description and a fallback variant.

```mermaid
stateDiagram-v2
[*] --> Children
Children --> Filters : none given
Filters --> Actions : none given
Actions --> [*]
```

## The public renderer
Lines: 67-74
FormActionsRenderer is the ViewBuilder function that returns the molecule wrapped in AnyView. It ignores the optional modifier argument and passes onEvent along as an escaping closure. The shell's renderer table, defined elsewhere, uses it to draw the form actions pattern.
