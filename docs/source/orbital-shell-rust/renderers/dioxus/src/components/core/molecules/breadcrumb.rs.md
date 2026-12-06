## What this file is for
Lines: 1-18
This file renders the breadcrumb pattern, a trail of links that shows where the user is. It sits in the core molecules folder of the Dioxus renderer crate. BreadcrumbRenderer is a unit struct. The file imports ValueMap next to Value, since it builds specs by hand.

icon_spec takes a name and returns a Value object with type icon, the name and a small size. It makes a ValueMap, inserts three fields and wraps it. Calls to into convert plain strings into the types the map expects.

## The button spec
Lines: 19-45
button_spec builds a link-styled button spec for one crumb. It takes the item, its index, the label and an optional href. If the item has an icon name, it is added. If the item has an event, the button gets an action and a payload with the label, the index and the href when present. An else if branch handles the case with no event but an href, which becomes a plain link. A crumb with an event therefore sends an event instead of navigating.

```mermaid
flowchart LR
A[item] --> B[event]
A --> C[href]
B --> D[action and payload]
C --> E[link]
```

## Choosing the crumbs
Lines: 46-86
The render method returns an empty element when fromNavStack is true, which means another part draws the trail. It reads the items and an optional maxItems, filtered to positive values.

The crumbs are a Vec of Option of a pair of an index and a reference to an item. When there are more items than the maximum, the list starts with the first item, then a None that stands for an ellipsis, then the last max minus one items taken with skip. This gives the shape first, ellipsis, tail. In other cases every item is wrapped in Some with map and the Some constructor passed as a function. The references borrow from the items vector, so no data is copied.

The separator is an icon spec from the separator prop, which defaults to a chevron.

## Markup
Lines: 87-126
The rsx draws a nav with an ordered list. A for loop over the crumbs with enumerate matches each one. A Some crumb reads the label, the href from path or href, and whether it is current. Without an explicit isCurrent on any item, the last crumb is current. A current crumb is drawn as plain text with aria-current page. Other crumbs render the button spec through the registry. A separator follows each crumb except the last. A None crumb draws an ellipsis. The separator is flipped for right-to-left layouts by a class.

```mermaid
sequenceDiagram
participant R as BreadcrumbRenderer
participant G as Registry
R->>R: choose crumbs
R->>G: render button spec
R->>G: render separator icon spec
G-->>R: Elements
```

The registry, defined elsewhere, uses this renderer for breadcrumb specs.
