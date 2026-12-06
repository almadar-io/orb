## What this file is for
Lines: 1-66
This file renders the file-tree pattern for the Dioxus renderer: an expandable tree of folders and files, or a flat list of items linked by parent ids. It mirrors the web FileTree molecule. FileTreeRenderer is a unit struct with an associated constant NAME.

TreeProps derives Props, Clone and PartialEq, which Dioxus needs to compare props between renders. Node is the nested shape, with a name, a path, a directory flag, children, a note, an expandable flag and a size. Item is the flat shape, with an id, a label, a parent id and an icon. parse_node reads a Node from a Value and calls itself for each child, so a nested Value tree becomes a nested struct tree. parse_item reads one Item.

## Small helpers
Lines: 68-114
file_icon maps a file extension to an icon name, using rsplit to take the last part after a dot and a match with or-patterns. format_size and js_number format sizes the way JavaScript would, whole numbers without a decimal part. icon_spec builds an icon spec. emit sends an event with one field through an optional sink, and the pattern if let on a tuple of two Options runs only when both exist.

```mermaid
flowchart LR
A[parse_node] --> B[Node tree]
C[parse_item] --> D[Item list]
B --> E[tree_node]
D --> F[flat_node]
```

## Shared state
Lines: 116-147
Shared is a Clone struct that all rows receive. It holds the sink, three signals, the declared event names, the indent, the selected key, a look flag and a default active key. A Signal from Dioxus is a small handle that can be copied and read in event handlers, which makes sharing state cheap. The three signals are the focused row, expand overrides by key and a set of paths already asked for in a lazy load.

active_key returns the focused row or the default. set_override copies the map with peek, which reads without subscribing, inserts a value and sets the signal.

## Nested rows with tree_node
Lines: 149-328
tree_node renders one Node and then its children by calling itself, so the recursion in the data matches the recursion in the code. It decides whether the node is expandable, whether it starts expanded, using the override map, the revealed set and a rule that top-level directories start open.

Three Callback values are built with move closures: toggle_derived, which also emits a node-expand event once for lazy children, toggle and activate. A Callback is a clonable function handle that Dioxus can call from event handlers.

The row is a div with treeitem role, aria level, selected and expanded attributes, and a tabindex that makes only the active row tabbable. The onkeydown handler matches the key: Enter and space activate, the right arrow expands and the left arrow collapses, using match guards. Children are rendered inside a group div when open.

```mermaid
stateDiagram-v2
[*] --> Collapsed
Collapsed --> Expanded : right arrow or click
Expanded --> Collapsed : left arrow or click
```

## Flat items with flat_node
Lines: 330-486
Flat holds a map from parent id to child items, the set of selected ancestors and the set of listed ids. It borrows from the items with a lifetime parameter, written as Flat of a, which says the map keys and references live no longer than the items vector that owns the data.

flat_node renders one Item in the same way. A row expands by default at depth zero, when it is an ancestor of the selected item or when it is listed. In nav look the rows are taller and use different icons. The activate callback emits a node-select event with the id, and an optional action icon appears on hover and emits a node-action event. Children come from the map through into_iter and flatten, which walks an Option of a Vec without a branch.

## The Tree component and use
Lines: 488-613
Tree is a function component. It makes three signals with use_signal, builds the Shared struct from props with a helper closure non_empty, and drops the role attribute from the shared root attributes because the tree sets its own role.

When the items prop exists, it builds the children map and roots with a match on the parent id filtered by whether the parent exists, using entry and or_default. It then walks up from the selected item to collect ancestors, with a loop that stops on a cycle because insert returns false for a repeated id. With no items it parses the nested tree prop and renders tree_node for each node.

FileTreeRenderer implements DioxusPatternRenderer and wraps Tree in rsx. The registry registers it by name, and programs listen for events such as onFileSelect, onNodeSelect and onNodeExpand.

```mermaid
sequenceDiagram
participant R as Registry
participant F as FileTreeRenderer
participant T as Tree
R->>F: render props
F->>T: owned props and view
T->>T: tree_node or flat_node
```
