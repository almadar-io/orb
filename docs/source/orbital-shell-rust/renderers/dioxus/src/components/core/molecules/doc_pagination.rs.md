## What this file is for
Lines: 1-34
This file renders the doc-pagination pattern for the Dioxus renderer: the previous and next page links at the bottom of a documentation page. It mirrors the web DocPagination component. DocPaginationRenderer is a unit struct with an associated constant NAME.

Two constants hold Tailwind class strings for the link card and the arrow. link_of reads a key from the props and keeps it only if it is an object, returning an Option of an owned Value; filter on an Option keeps the value only when the closure says true. The helper stack appends a children array to a field list and builds a spec with pattern_spec.

## Spec helper functions
Lines: 36-82
icon builds an icon spec using the arrow class. label_stack builds a vertical stack with an optional category caption and a label. get_string followed by filter drops an empty category. card wraps content in a ghost button spec carrying a class and an optional href, so the whole card is a link. spacer returns an empty box with a flex-1 class, so a missing side keeps the other link pushed to its edge.

All these functions return Value, because the renderer builds descriptions and lets the registry draw them. Taking &Value and &str keeps the helpers borrowing instead of cloning.

```mermaid
flowchart LR
A[link_of] --> B[label_stack]
B --> C[card]
D[icon] --> C
E[spacer] --> F[hstack]
C --> F
```

## The render method
Lines: 84-156
render reads the prev and next links. If both are missing it returns an empty rsx. Otherwise it builds the previous node with a left arrow and start-aligned text, and the next node with right-aligned text and a right arrow. A match on prev.as_ref() chooses a card or a spacer. as_ref turns an Option of a value into an Option of a reference so the original is not moved.

The final fields start with nav_landmark output, then add justify, align, gap and class entries to a Vec of String and Value pairs. The registry renders an hstack with both nodes.

The registry registers this renderer, and it depends on the shared constant DOC_NAV_CARD_HOVER from the renderer module so doc cards share one hover style.

```mermaid
sequenceDiagram
participant R as Registry
participant D as DocPaginationRenderer
R->>D: render props
D->>D: prev and next nodes
D->>R: render_spec hstack
```
