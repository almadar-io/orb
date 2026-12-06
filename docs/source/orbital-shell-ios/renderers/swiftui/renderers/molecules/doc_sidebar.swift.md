## What this file is for
Lines: 1-24
This file draws the navigation sidebar of a documentation site on iOS as a tree of categories and links. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. It has two views: a recursive category view and the sidebar view that starts it.

DocSidebarCategoryView is a struct that conforms to View. It takes the owner props, one tree node, its depth and the onEvent closure, and keeps a State flag named expanded. The init seeds expanded from a static function holdsActive, which searches the subtree for an active item. holdsActive calls itself on each child inside a contains closure, so a category that holds the current page starts open.

```mermaid
flowchart LR
A[Sidebar view] --> B[Category view]
B --> B
B --> C[link button]
B --> D[plain label]
```

## A category, a label or a link
Lines: 26-70
The body checks the node's children. If there are children, it draws a header row with a chevron icon, the label and a spacer. A tap toggles expanded, and accessibility sees a button with an expanded or collapsed value. When expanded, it draws a child DocSidebarCategoryView for each child, one level deeper, with extra leading padding. A struct that contains itself as a child view is fine here because the body is computed, and recursion happens at draw time.

If there are no children and no href, the node is a plain muted label. Otherwise it is a link: a ButtonRenderer with link props from AtomKit.linkProps, a secondary variant when active and ghost otherwise, left aligned and indented by depth, with the selected trait when active. The three cases are separate branches of if, else if and else inside the ViewBuilder body.

```mermaid
stateDiagram-v2
[*] --> Collapsed
[*] --> Expanded
Collapsed --> Expanded : tap header
Expanded --> Collapsed : tap header
```

## The sidebar and the entry point
Lines: 72-96
DocSidebarMoleculeView reads the items array and draws one DocSidebarCategoryView per item at depth zero, in a left-aligned column that groups its children for accessibility. DocSidebarRenderer is a ViewBuilder function that wraps the sidebar in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name. The page content, the table of contents and the pagination molecules in the same folder complete a documentation page.
