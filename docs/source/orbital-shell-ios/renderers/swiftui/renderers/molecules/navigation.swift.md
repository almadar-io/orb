## What this file is for
Lines: 1-11
This file renders the navigation molecule, a horizontal or vertical list of link buttons with optional collapsible submenus. It sits in the iOS shell's SwiftUI renderers under molecules, the tier of token styled grouped containers.

NavigationMoleculeView is a struct conforming to View with props, onEvent and the theme. Its State property open is a Set of strings, the ids of submenus currently expanded. A Set gives fast membership tests and cheap insert and remove.

## The body
Lines: 12-30
The body reads an error text, the items array and whether the orientation is horizontal. It branches in order. Loading shows a SkeletonRenderer, an error shows centered red text, a horizontal menu shows a horizontal ScrollView holding an HStack, and anything else shows a left aligned VStack. Both layouts call the same entries function, so one description serves both orientations.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Error : error text
Error --> Horizontal : horizontal
Error --> Vertical : vertical
```

## Entries and submenus
Lines: 32-62
The entries function is a ViewBuilder that loops over the item indices. Each item gets an id from its id or label and an optional subMenu array. When there is no submenu, the item is a plain link button built with AtomKit.linkProps. When there is one, the button gets a chevron icon that points up when open and down otherwise, a local action, and an onEvent closure that inserts or removes the id from the open set. An optional danger badge follows, and the selected trait marks an active item.

When the id is in the open set, the submenu items are drawn indented below, each as a link button with active forced to false.

```mermaid
flowchart LR
A[Item] --> B[No submenu]
A --> C[Has submenu]
C --> D[Toggle open set]
D --> E[Indented links]
```

## Base props and a dictionary extension
Lines: 64-81
The base function builds the common button props: primary when active, ghost otherwise, small size, the label, the disabled flag, and a left icon when present. The active argument defaults to nil, and the nil coalescing operator picks the item's own flag.

Below is an extension on Dictionary constrained with a where clause to String keys and AnyCodable values. An extension adds methods to an existing type, and the where clause limits it to this key and value pair. Its merging method calls the standard library merging with a closure that prefers the new value. Other renderers in the shell use this shortcut.

## The public renderer
Lines: 83-90
NavigationRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The registry defined elsewhere in the shell calls it.
