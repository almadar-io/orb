## What this file is for
Lines: 1-12
This file renders the menu molecule, a dropdown menu with a trigger, optional header and footer, items and nested submenus. It is part of the iOS shell's SwiftUI renderers in the molecules tier.

MenuMoleculeView is a struct conforming to View, holding props, onEvent and the theme. The body starts by reading the items array.

## The body
Lines: 13-23
The body uses SwiftUI's Menu control, which takes a content closure and a label closure. The content holds an AtomSlot for an optional header, a ForEach calling entry for each item, and an AtomSlot for an optional footer. The label closure holds the trigger slot. AtomSlot is a helper defined elsewhere that renders an optional node. The container groups its accessibility children.

```mermaid
flowchart LR
A[Header slot] --> B[Item entries]
B --> C[Footer slot]
D[Trigger slot] --> E[Menu]
```

## One entry
Lines: 25-53
The entry function returns AnyView so its branches, which produce different view types, can share one return type. It builds a label and a stable id, using the item's id or one made from the lowercased label with spaces turned into dashes plus the index.

Three cases follow. A divider type returns a DividerRenderer. An item with a subMenu array returns a nested Menu whose content recursively calls entry, which is how menus nest to any depth. Anything else becomes a button.

The button props start as a mutable dictionary with a danger or ghost variant, small size, the label and the disabled flag, plus an icon when present. A url without an href is turned into an href target. AtomKit.linkProps, defined elsewhere, builds the final props. When the item has an event, merging adds an actionPayload with the item id and label. The row is an HStack with the ButtonRenderer and an optional badge.

```mermaid
stateDiagram-v2
[*] --> Divider
[*] --> Submenu
[*] --> Button
Submenu --> Button : recurse
```

## The public renderer
Lines: 56-63
MenuRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The renderer registry elsewhere in the shell calls it for the menu pattern.
