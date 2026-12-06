## What this file is for
Lines: 1-52
This file draws a side drawer panel on iOS with a title, a close button, children and an optional footer. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. DrawerMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure, the theme and the horizontal size class from the environment.

The body draws only when isOpen is true, and the default is true. A VStack stacks a header, the body and a footer. The header appears when a title exists or the close button is wanted. It holds an AtomSlot for the title and a ghost ButtonRenderer for close, with the close event from the props, followed by a divider. The body is AtomChildren, which draws the nodes in the children prop. The footer appears only when the props carry one, below another divider. AtomSlot and AtomChildren are helpers defined elsewhere.

```mermaid
flowchart LR
A[title and close] --> D[Drawer]
B[children] --> D
C[footer] --> D
```

## Surface and width
Lines: 41-64
The surface modifiers set the maximum width, make the drawer fill the height, apply the theme's surface image and backdrop helpers and the card color, and draw a one-line border on the inner edge. The overlay alignment chooses leading or trailing from the position prop, so a drawer on the right has its border on the left. A dialog shadow and the modal trait finish the container.

The private width property works out the size. A requested width such as 320px or 320 becomes a number, found by removing the suffix and converting with Double, which returns nil for other text. Full, or a compact horizontal size class, which means a phone in portrait, gives infinity, so the drawer fills the screen on a phone. Named sizes map to constants from AlmadarSizes, defined elsewhere, with the default being the medium one.

```mermaid
stateDiagram-v2
[*] --> Closed
Closed --> Open : isOpen true
Open --> Closed : closeEvent
```

## The renderer entry point
Lines: 67-74
DrawerRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name. The drawer holds no state: the open flag comes from the props, and the close button sends an event so the kernel decides.
