## What this file is for
Lines: 1-30

This file renders the documentation sidebar on Android: a tree of sections and links, where sections open and close and links navigate. It is a molecule renderer in the Compose shell with props as JSON, a Modifier and an onEvent callback.

DocSidebarRenderer reads the top-level items. Inside it defines hasActive, a lambda that checks whether any node under a starting node is marked active. It uses an ArrayDeque as a work list: it removes the first node, sets found if the node is active and adds the node's children. A loop with a work list does the search without recursion, so depth does not matter.

## Opening the right sections
Lines: 31-42

The seed lambda walks the tree breadth first. It keeps pairs of a node and a path string, such as 0.1.2 made from child indexes. For each node with children where any child has an active descendant, it adds the node's path to a set called initial. The loop then pushes the children with extended paths. The result is that sections that lead to the active page start open. The open state is a remembered set built from initial, so the user's later toggles are kept across recompositions.

```mermaid
flowchart LR
A[items] --> B[seed walk]
B --> C[initial paths]
C --> D[open state]
```

## The recursive Entry
Lines: 43-76

Entry is a local composable function declared inside the renderer with the Composable annotation. A local function can call itself, so it draws the tree recursively with a depth and a path. A node with children is a section: a ghost button with the label in upper case and a chevron, which toggles the path in the open set with the set plus and minus operators, followed, when expanded, by an indented Column of child Entries.

A node with no children and no href is a muted text label. A node with an href is a button that sends the shared NAVIGATE_EVENT constant, defined elsewhere, with the href as href and url, and it uses the secondary variant when marked active.

The outer Column carries a landmark role named Documentation navigation and draws an Entry for each top-level item.

```mermaid
sequenceDiagram
User->>Section button: tap
Section button->>Sidebar: toggle path in open set
User->>Link button: tap
Link button->>onEvent: NAVIGATE_EVENT with href
```

The pattern registry, defined elsewhere, maps the pattern name to this function.
