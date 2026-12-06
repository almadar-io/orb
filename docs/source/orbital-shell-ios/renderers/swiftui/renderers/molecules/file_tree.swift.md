## What this file is for
Lines: 1-36
This file draws a file tree on iOS: a nested list of folders and files that can be expanded and selected. It can read two data shapes, a nested tree and a flat list with parent ids. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. FileTreeMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure, the theme, a State set of open paths or ids and a State for the path picked locally.

The init works out which nodes start open. It takes the expandedPaths prop, then adds every top-level directory of the tree. For the flat form it builds a set of known ids and opens every item whose parent id is empty or unknown, which means every root. The for loops use a where clause to filter items without a separate step. The value goes into the State through the underscore wrapper name. An indent property reads the indent prop, default 16.

The body draws one node per tree root, and the flat list when the tree is empty.

```mermaid
flowchart LR
A[props tree] --> C[node view]
B[props items] --> D[flat view]
```

## Nodes of the tree
Lines: 38-91
glyph chooses a file icon from the extension with a switch on the last part of the name after splitting on dots, and size formats bytes as B or KB. The node method returns AnyView and draws one tree node recursively. It decides whether the node is a directory and expandable, whether it is open and whether it is chosen, from the selectedPath prop or the local pick. The row has a chevron or a spacer for alignment, a folder or file icon, the name in a monospaced font, an optional note and a size. The leading padding grows with the depth times the indent.

A tap on a directory toggles its path in the open set. A tap on a file stores the pick and sends a fileSelect event with the path, name and type. When the node is open, it calls itself for each child with depth plus one. The method returns AnyView because a function that calls itself cannot return an opaque some View type, which the compiler cannot resolve for a recursive call.

```mermaid
stateDiagram-v2
[*] --> Collapsed
Collapsed --> Expanded : tap directory
Expanded --> Collapsed : tap directory
```

## Flat items and the entry point
Lines: 93-143
flat finds the roots, the items whose parent id is empty or unknown, and draws each through the item method. item is recursive like node, but it finds children by filtering the full list for items whose parent id equals its id. The look prop selects a navigation look that uses a text icon by default. A tap toggles open for items with children, stores the pick and sends a nodeSelect event with the id. FileTreeRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.

```mermaid
sequenceDiagram
participant U as User
participant V as FileTree
participant K as onEvent
U->>V: tap file
V->>V: picked set
V->>K: fileSelect with path
```
