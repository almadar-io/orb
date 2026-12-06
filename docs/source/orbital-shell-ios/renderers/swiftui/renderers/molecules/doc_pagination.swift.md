## What this file is for
Lines: 1-22
This file draws the previous and next links at the bottom of a documentation page on iOS. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. DocPaginationMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure and the theme from the environment, all supplied or defined elsewhere.

The body reads the prev and next dictionaries as optional values. If both are nil nothing is drawn. Otherwise an HStack shows the previous link on the left and the next link on the right, and when one of them is missing, a Spacer takes its place so the other stays on its own side. The if let syntax binds the optional and draws the link only when it exists.

```mermaid
flowchart LR
A[prev] --> C[HStack]
B[next] --> C
C --> D[link or spacer]
```

## A link
Lines: 24-39
The link method takes the target, an icon name and a flag for the leading side. It reads the label and an optional category. It builds a ButtonRenderer with link props from AtomKit.linkProps, a ghost variant, and the icon placed as a left icon or a right icon. The dictionary key is chosen with a conditional expression, which is allowed in a dictionary literal. The label joins the category and the label with a centered dot when a category exists.

The button gets a frame aligned to the leading or trailing edge, padding and a rounded outline from the theme tokens, so each link looks like a bordered card.

## The renderer entry point
Lines: 42-49
DocPaginationRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name. Navigation itself is carried by the props that linkProps builds, so this view sends no event of its own.

```mermaid
sequenceDiagram
participant U as User
participant B as Link button
participant K as onEvent
U->>B: tap
B->>K: navigation action from linkProps
```
