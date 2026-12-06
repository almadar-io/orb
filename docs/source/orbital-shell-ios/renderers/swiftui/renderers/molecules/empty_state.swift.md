## What this file is for
Lines: 1-22
This file draws an empty state on iOS: a centered icon, a title, a description and an optional action button. Several other molecules in the folder, such as the data grid, data list and chart, use it when they have no data. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. EmptyStateMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure and the theme from the environment, all supplied or defined elsewhere.

The body reads the variant, the look, a destructive flag, which is true for the destructive prop or an error variant, a success flag, an icon name passed through the alias method, a title that falls back to the message prop and then to No items, a description, an action label and event, and a tint name. The halo color is chosen by nested conditional expressions among the error tone, the success tone and a muted color.

```mermaid
flowchart LR
A[variant] --> B[tint]
A --> C[halo color]
D[look] --> E[icon size]
```

## Drawing and aliasing
Lines: 23-53
A VStack holds the icon inside a circular halo, unless the look is text-only or there is no icon. The icon is large for the icon-only look and extra large otherwise. Then come the title, a muted description and, when both an action label and an action event exist, a ButtonRenderer child that is danger styled when the state is destructive and primary otherwise. The container fills the width and groups its children for accessibility.

The private alias method uses a switch to turn the names check, error and warning into check-circle, x-circle and alert-circle, so callers can use short names and every other name passes through the default case.

## The renderer entry point
Lines: 55-62
EmptyStateRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.

```mermaid
stateDiagram-v2
[*] --> Muted
Muted --> Destructive : error variant
Muted --> Success : success variant
```
