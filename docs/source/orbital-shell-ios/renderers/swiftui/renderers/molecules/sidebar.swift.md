## What this file is for
Lines: 1-25
This file renders the sidebar molecule: a brand header, a collapse button, navigation entries and a footer. It lives in the iOS shell's SwiftUI renderers under molecules.

SidebarMoleculeView is a struct conforming to View. Its State boolean folded is seeded from defaultCollapsed by a custom init. The computed collapsed property is controlled or uncontrolled: if the props contain a collapsed key that value wins, otherwise the local folded flag is used. The toggle function computes the next state, updates folded only when uncontrolled, and sends collapseChangeEvent with the new value if the event exists.

## The body
Lines: 27-51
The body handles loading with a SkeletonRenderer and errors with centered red text. Otherwise a VStack stacks a header, a divider, the items and a footer, on a card background with a combined accessibility container.

```mermaid
flowchart LR
A[Header] --> B[Divider]
B --> C[Entries]
C --> D[Footer]
```

## Header and logo
Lines: 53-102
The header property builds an HStack. The brand group has a logo mark and, when expanded, a bold brand name. A tap on it sends logoClickEvent if one is set, and the button trait is added only then. A collapse button, hidden by hideCollapseButton, shows a chevron pointing right when collapsed and left otherwise, and calls toggle. An optional close button sends closeEvent.

The logoMark function is a ViewBuilder with three cases tried in order. A logo node prop is drawn through AtomSlot. Otherwise a logoSrc image is drawn with ImageRenderer at a fixed square size. Otherwise the first letter of the brand name, uppercased, is drawn in a rounded primary colored tile, using String(brand.prefix(1)).

```mermaid
stateDiagram-v2
[*] --> Expanded
Expanded --> Collapsed : toggle
Collapsed --> Expanded : toggle
```

## Entries and footer
Lines: 104-137
The entry function reads the active flag from active or isActive. Each item is a button built with AtomKit.linkProps. When the sidebar is collapsed it shows only an icon, a circle if none is given, with the label as the aria-label. When expanded it shows the label and a left icon, and a spacer and a danger badge follow. Active items are primary and carry the selected trait.

The footer property draws a divider and the footerContent and userSection slots only when at least one exists.

## The public renderer
Lines: 140-147
SidebarRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The registry defined elsewhere in the shell calls it.

```mermaid
sequenceDiagram
participant U as User
participant S as Sidebar
participant R as Runtime
U->>S: tap collapse
S->>S: toggle folded
S->>R: collapseChangeEvent
```
