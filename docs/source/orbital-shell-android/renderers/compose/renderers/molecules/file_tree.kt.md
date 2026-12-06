## What this file is for
Lines: 1-55

This file renders a file tree on Android. It supports two data shapes: a nested tree of files and directories, and a flat list of items linked by parent ids, used for navigation trees. It is a molecule renderer in the Compose shell with props as JSON, a Modifier and an onEvent callback.

FileTreeRenderer reads the nested tree, the flat items, an indent size and a look name. The set known holds the item ids. The initial open set is built by adding three sets: the expanded paths from the props, the paths of all directories in the tree, and the ids of root items, those with no parent or a parent that is not known. Sets are combined with the plus operator. The open set and the picked key are remembered state.

A local class FileRow holds a node, depth, key, a flat flag and an expandable flag. The two local functions walk and walkItem add rows to a list. walk follows the nested form: a node is expandable when it is a directory, has children or says it is expandable, and its children are visited only when its path is in the open set. walkItem follows the flat form by filtering the items whose parent id is this node's id. Only open nodes are expanded, so the list holds exactly the rows to draw.

```mermaid
flowchart LR
A[tree] --> C[walk]
B[items] --> D[walkItem]
C --> E[FileRow list]
D --> E
```

## Icons and selection
Lines: 56-75

The selected key is the selectedPath or selectedId prop or, failing that, the locally picked key. The glyph lambda picks an icon from the file extension with substringAfterLast and a when: code files, JSON files, text files and a default file icon.

## Drawing the rows
Lines: 76-115

A Column draws one Row per entry in the row list. The row icon depends on whether it is flat or nested, a directory, and open. The row is clipped, tinted with the primary color when chosen, and clickable with the Button role. The click handler has three cases. For a flat row it toggles open if expandable, remembers the pick and sends nodeSelect with the id. For a directory it only toggles open. For a file it remembers the pick and sends fileSelect with the path, name and type. A semantics block marks selection for accessibility. The start padding grows with the depth times the indent.

Inside a row, a chevron shows for expandable entries and a spacer otherwise, then the icon, then the label, or a monospace name with an optional note and a size in bytes or kilobytes.

```mermaid
stateDiagram-v2
Closed --> Open : tap directory
Open --> Closed : tap directory
```

The pattern registry, defined elsewhere, maps the pattern name to this function.
