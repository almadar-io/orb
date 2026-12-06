## What this file is for
Lines: 1-11
This file draws the compact activity rail on iOS, the phone form of a list of labelled items where one is active. It sits in the molecules folder of the SwiftUI renderers, and the comment on line 4 says a molecule is a grouped container styled by tokens only. It has no view struct: ActivityRailRenderer is one free function marked ViewBuilder that takes the props as an AnyCodable value, an optional modifier and an onEvent closure, and returns AnyView. The escaping attribute on the closure means it may be stored and called after the function returns.

## The rail body
Lines: 12-25
The comment says this follows the web ActivityRail compact form: one labelled row per item, the active one primary, and picking one emits the change event with an id. The function reads the items array, the active id and the change event name from the props, using optional chaining and nil-coalescing for missing data.

It returns a VStack with a ForEach over the item indices. Each item becomes a ButtonRenderer child, so the rail reuses the button renderer instead of drawing buttons. The variant is a conditional expression: primary when the item's id equals the active id and ghost otherwise. The left icon, label, action name and an action payload that holds the item's id come from the item. The accessibility trait is selected only for the active item, written as an empty array literal for the other case. AtomChildren then draws an optional footer from the props. AtomKit.child and AtomChildren are helpers defined elsewhere.

```mermaid
flowchart LR
A[props items] --> B[ButtonRenderer per item]
C[active id] --> B
B --> D[onChange event with id]
E[footer] --> F[AtomChildren]
```

## How the shell uses it
Lines: 25-25
The last line closes the function. A registry elsewhere in the shell maps the pattern name to ActivityRailRenderer, which shares the signature of every renderer in this folder.
