## What this file is for
Lines: 1-16
This file renders the doc-breadcrumb pattern for the Dioxus renderer. The comment says it mirrors the web component DocBreadcrumb.tsx. DocBreadcrumbRenderer is a unit struct with an associated constant NAME. The imports bring in helpers for building specs: array_value, cn, layout_box_spec, nav_landmark and pattern_spec, all defined in the renderer module.

## Building the breadcrumb row
Lines: 18-85
The render method reads the items array and loops over it with enumerate. For each item it reads a label and an optional non-empty href. From the second item on, it pushes a small chevron icon spec as a separator.

A match on the pair (is_last, href) picks the node. A tuple match lets two conditions drive one decision. When the item is not last and has a link, it becomes a link-variant button. Every other case becomes a caption typography span, with a stronger style for the current page. Plain Value specs describe each node, and nothing is drawn yet.

The nodes go into an hstack spec with a small gap, centered alignment and wrapping.

```mermaid
flowchart LR
A[items] --> B[icon separator]
A --> C[link button]
A --> D[caption text]
B --> E[hstack row]
C --> E
D --> E
```

## Wrapping in a landmark
Lines: 86-95
The row is wrapped with layout_box_spec, which receives a class, accessibility fields from nav_landmark and the row as its only child. nav_landmark builds navigation attributes with a translated label from the i18n module, so screen readers announce a breadcrumb navigation. The registry then renders the final spec.

The registry module registers this renderer under the pattern name, and the file relies on the button, icon, typography and hstack patterns being registered too.

```mermaid
sequenceDiagram
participant R as Registry
participant B as DocBreadcrumbRenderer
participant S as render_spec
R->>B: render props
B->>S: layout box spec
S-->>R: Element
```
