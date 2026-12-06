## What this file is for
Lines: 1-38
This file draws a breadcrumb trail on iOS. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. BreadcrumbMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure and the theme, all supplied or defined elsewhere.

A private enum Crumb has two cases: item, which carries a value and its index as associated values, and collapsed. An enum with associated values lets one array hold two different shapes safely. The body reads the items and the maxItems limit. When the limit is positive and exceeded, the crumbs are the first item, the collapsed marker and the last few items, joined with the plus operator on arrays and taken with suffix. Otherwise all items are shown.

A flow layout then draws each crumb in an HStack. A switch over the crumb draws an ellipsis for collapsed or calls the crumb method for an item, and every crumb except the last is followed by a separator icon, a chevron by default. The container is labelled Breadcrumb for accessibility unless the props set another label.

```mermaid
flowchart LR
A[items] --> B[limit check]
B --> C[first]
B --> D[collapsed]
B --> E[last items]
```

## One crumb
Lines: 40-70
The crumb method is a ViewBuilder with three cases. The last crumb is plain text, with an optional icon, marked as selected for accessibility. A crumb that has an event or an href is a link button built through ButtonRenderer. When no event is set, AtomKit.navigate, a helper defined elsewhere, produces the route as a tuple with event, payload and href. Otherwise the tuple is made by hand, with Optional none for the payload. The action payload falls back to the label, href and index when the route gives none. Any other crumb is muted text.

```mermaid
stateDiagram-v2
[*] --> Link
Link --> Selected : last crumb
Link --> Plain : no event or href
```

## The renderer entry point
Lines: 73-80
BreadcrumbRenderer is a ViewBuilder function that wraps the molecule in AnyView, with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.
