## What this file is for
Lines: 1-28

This file renders a breadcrumb trail on Android. It is a molecule renderer in the Compose shell with the usual props, Modifier and onEvent arguments. OptIn marks use of the experimental FlowRow.

BreadcrumbRenderer reads the items, an item event name, a separator glyph name that defaults to chevron-right, and a maxItems limit. The trail is collapsed when a limit is set and there are more items than it. The shown list is a list of index and item pairs: withIndex pairs each item with its position, and when collapsed the list keeps the first item plus the last maxItems minus one. Keeping the original index means a click still names the real item.

## Drawing the trail
Lines: 29-59

FlowRow lays the crumbs out left to right and wraps on a narrow screen. The loop uses forEachIndexed with a destructured pair, so each step has the position in the shown list and the original index. For the second position of a collapsed trail an ellipsis and a separator are drawn first, which marks the gap.

The last crumb, or any crumb with no event, is plain: an optional icon and the label, in the primary color when last and muted otherwise, truncated if long. Other crumbs are link-style buttons. Their event is the item's own event, or the shared item event as a default through string with a default argument. The payload holds the label, a link from the path or href field, and the original index. A separator glyph follows every crumb except the last.

```mermaid
flowchart LR
A[items] --> B[collapse if over maxItems]
B --> C[plain crumb]
B --> D[link button]
D -->|itemEvent| E[onEvent]
```

The pattern registry, defined elsewhere, maps the pattern name to this function.
