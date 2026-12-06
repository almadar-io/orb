## What this file is for
Lines: 1-40
This file draws the table of contents of a documentation page on iOS: a column of link buttons, one per heading, with the current heading marked. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. DocTocMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure and the theme from the environment, all supplied or defined elsewhere.

The body reads the items array and the activeId prop. It draws a VStack with a ForEach over the item indices. For each item it compares the item's id with the active id and builds a ButtonRenderer child. The button's link props come from AtomKit.linkProps with a synthetic dictionary whose href is a hash sign followed by the item's id, so pressing a button targets the heading with that id on the page. The button variant is ghost, small, and its label is the heading text.

Each button is left aligned and indented when the heading level is three or more, with a conditional padding value. An overlay on the leading edge draws a thin rectangle that is filled with the accent color when the item is active and clear otherwise. The selected accessibility trait is added only for the active item, written as an empty array in the other case.

```mermaid
flowchart LR
A[props items] --> B[button per heading]
C[activeId] --> D[accent bar]
B --> D
```

## The renderer entry point
Lines: 42-49
DocTocRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name. The molecule only shows which heading is active: the host sets activeId in the props, and this view does not track scrolling.

```mermaid
sequenceDiagram
participant H as Host
participant T as DocToc
participant U as User
H->>T: props with activeId
U->>T: tap heading
T->>H: link action to hash id
```
