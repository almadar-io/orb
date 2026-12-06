## What this file is for
Lines: 1-26
This file draws a grid of feature cards on iOS. It sits in the molecules folder of the SwiftUI renderers, and the comment on line 4 says a molecule is a grouped container styled by tokens only. It has no view struct: FeatureGridRenderer is one free function marked ViewBuilder. It takes the props as an AnyCodable value, an optional modifier and an escaping onEvent closure, and returns AnyView.

The function reads the items array from the props, with a fallback to an empty array through optional chaining and nil-coalescing. It then returns a SimpleGridRenderer, a renderer defined elsewhere, wrapped in AnyView. The grid's props are made by AtomKit.child, which carries over context from the owner props, and hold a column count from the columns prop, defaulting to three, a gap that defaults to medium and a children array.

## Turning items into cards
Lines: 17-25
The children are the result of map over the items. The closure has an explicit parameter type and return type, which helps the compiler with a long expression. For each item it copies the item's dictionary into a mutable local, replaces the type with feature-card, and wraps it again with AtomKit.child. So the grid never draws a card itself: it describes each item as a feature-card node, and the registry elsewhere finds the feature card renderer, which is in the same folder, for each node. The title, description, icon and href keys on the item then become the card's props. The grid is a layout built entirely from nodes.

```mermaid
flowchart LR
A[props items] --> B[map to feature-card nodes]
B --> C[SimpleGridRenderer]
D[columns and gap] --> C
```

## How the shell uses it
Lines: 26-26
A registry elsewhere in the shell maps the feature grid pattern name to FeatureGridRenderer, which has the signature shared by every renderer in this folder. The function forwards onEvent to the grid, and the cards use it for their link events.

```mermaid
sequenceDiagram
participant R as Registry
participant G as FeatureGridRenderer
participant S as SimpleGridRenderer
R->>G: props with items
G->>S: cols gap and feature-card children
S->>R: AnyView
```
