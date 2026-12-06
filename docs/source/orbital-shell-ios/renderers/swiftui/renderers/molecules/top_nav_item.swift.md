## What this file is for
Lines: 1-10
This file draws one item of a top navigation bar in the iOS shell's SwiftUI renderers. An item is either a single button or a dropdown menu with child entries. The tier comment marks it as a molecule styled only by theme tokens.

TopNavItemMoleculeView is a View struct that conforms to the View protocol, so it must supply a body. It holds props, an onEvent closure that reports an event name and optional payload, and the theme read from the environment with the Environment property wrapper.

## Single item or menu
Lines: 11-37
body takes the item dictionary from props, defaulting to an empty dict with the nil-coalescing operator. It reads the children array and computes active: true when the item itself is active or any child is, using contains(where:) with a closure.

If there are no children, body returns entry for the item. Otherwise it returns a SwiftUI Menu, whose content closure lists one entry per child and whose label closure draws the item label with a chevron-down icon. The label gets foreground colour, padding, a minimum height from a density token, a primary background when active and a rounded clip. Modifiers add a verification id and a selected accessibility trait. The verification helpers and AtomKit are defined elsewhere.

Because both branches of the if return different types, body relies on the ViewBuilder behaviour that SwiftUI applies to body, which turns an if and else into a conditional view.

```mermaid
flowchart LR
A[item] -->|no children| B[entry]
A -->|children| C[Menu]
C --> B
```

## Active detection and entries
Lines: 39-66
isActive returns true when the active flag is set or when the href is not empty and equals the activeHref prop. This is explicit data, not a guess from the route.

entry is a ViewBuilder method. It reads the tone prop to pick between a soft secondary style and a solid primary style for an active item, and calls AtomKit.navigate to resolve the item into a route with an event, payload and href. A ButtonRenderer then draws the item with variant, label, left icon, action, payload (falling back to null with the nil-coalescing operator) and href, and passes the outer onEvent straight through. If the item has a non-empty badge, a badge is drawn next to the button with a variant that follows the active state.

```mermaid
flowchart LR
A[isActive] --> B[Variant]
C[navigate] --> D[ButtonRenderer]
B --> D
D --> E[Badge]
```

## How the rest of the crate uses it
Lines: 69-76
TopNavItemRenderer is a ViewBuilder function returning AnyView. Type erasure lets a registry defined elsewhere store all renderers under one signature of props, optional modifier and onEvent, and call them by pattern name. A parent nav bar renderer, also defined elsewhere, would be the caller that supplies the item prop.
