## What this file is for
Lines: 1-30
This file renders the doc-sidebar pattern for the Dioxus renderer: a navigation tree for documentation, with collapsible categories and links. It mirrors the web DocSidebar component. DocSidebarRenderer is a unit struct with an associated constant NAME, and STACK_NONE is a class string for a column with no gap.

child_items reads the items array of a node into an owned Vec, using and_then, map and unwrap_or_default to get an empty list when there is none. has_active is recursive: a node is active if its own active flag is set or if any child is, checked with any over the children and a function passed by name. Recursion over a Value tree needs no extra data structure, because each call just looks one level down.

## The recursive category component
Lines: 32-122
CategoryProps carries the item, a depth, an owned view and a registry. DocSidebarCategory is a function component that can render itself for its children, so Dioxus builds a tree of components. A category with children starts expanded when a child is active; that choice is made by passing the computed initial value to use_signal, a hook for local state.

For a category, the code builds a ghost button spec holding a chevron icon and an uppercase caption. The icon depends on the open state. The header is rendered with render_with_local_sink, a helper in the renderer module that gives the spec a closure for private events. The closure returns true when it handled the event: it flips the expanded signal for the private toggle event and returns false for anything else.

If open, the component renders its children inside an indented div, and each child is a new DocSidebarCategory with depth plus one and a key from the index. Keys let Dioxus match list items between renders.

```mermaid
flowchart LR
A[child_items] --> B[has_active]
B --> C[DocSidebarCategory]
C -->|children| C
C --> D[button spec]
```

## Leaf rows
Lines: 124-166
A node without children is a leaf. The label becomes a typography span, bolder when active. If the item has no non-empty href, the code uses a let-else statement to return a plain div with an idle style. Let-else binds a pattern or runs a diverging block, here a return.

With a link, the leaf becomes a ghost button whose class depends on the active flag, using the DOC_NAV_ROW constants from the renderer module. An active link also gets aria-current set to page, which tells assistive tech which page is open.

## The renderer and its use
Lines: 168-203
render reads the items, builds a class and gets shared root attributes with defaults for the role navigation and a translated aria-label, through shared_root_attrs_with_defaults from the registry module. It makes an owned view with to_owned and spreads attrs into the root div with the double-dot syntax of rsx.

Each top-level item becomes a DocSidebarCategory with depth zero. The registry registers DocSidebarRenderer by pattern name, and the recursion lives only inside this file.

```mermaid
sequenceDiagram
participant R as Registry
participant D as DocSidebarRenderer
participant C as DocSidebarCategory
R->>D: render props
D->>C: item and depth 0
C->>C: child at depth 1
```
