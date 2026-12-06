## What this file is for
Lines: 1-11
This file draws the master detail layout organism for the iOS shell's SwiftUI renderers: a list pane and a detail pane, shown side by side on wide screens and one at a time on compact screens. The tier comment says organisms are List, Form or ScrollView fragments.

MasterDetailLayoutOrganismView is a View struct with props, an onEvent closure and the theme from the environment. It also reads horizontalSizeClass from the environment, a value SwiftUI sets to compact on narrow screens. Environment is a property wrapper that pulls a value injected by an ancestor view.

## Choosing the layout
Lines: 12-26
body reads the hasSelection flag and the master width, parsed by AtomKit.length from a string such as 350px, with a fallback of 350. On a compact size class it shows the detail pane when something is selected and the master pane otherwise, so the user moves between the two screens. On a regular size class it shows an HStack with the master pane at a fixed width, a thin trailing border drawn as an overlay, and the detail pane filling the remaining width.

```mermaid
stateDiagram-v2
[*] --> Master
Master --> Detail : hasSelection
Detail --> Master : selection cleared
```

## The panes
Lines: 28-53
masterPane wraps the master slot in AlmadarBoundedScrollView, a helper defined elsewhere that bounds a scroll area. detailPane is a ViewBuilder property with three branches: the detail slot when there is a selection, an emptyDetail node when one is given and not blank, and otherwise the centred text Select an item inside a dashed rounded outline. The dashed outline uses a StrokeStyle with a dash array of spacing tokens.

The layout never decides whether something is selected: that comes from the hasSelection prop, so the choice is explicit data from the program.

## Rendering slots
Lines: 55-74
slot takes an optional node. When it is an array, it renders each child with RenderChild inside a VStack; when it is a single node, it renders that one; otherwise nothing is drawn. RenderChild is defined elsewhere and turns a pattern node into a view.

MasterDetailLayoutRenderer is a ViewBuilder function returning AnyView, so a registry defined elsewhere can store every renderer under one signature.

```mermaid
flowchart LR
A[props] --> B[masterPane]
A --> C[detailPane]
B --> D[slot]
C --> D
D --> E[RenderChild]
```
