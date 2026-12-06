## What this file is for
Lines: 1-21
This file draws the action palette molecule on iOS: a labelled group of draggable action tiles. It sits in the molecules folder of the SwiftUI renderers, and the comment on line 4 says a molecule is a grouped container styled by tokens only. The props arrive as an AnyCodable value, defined elsewhere, and an onEvent closure carries events back to the kernel.

ActionPaletteMoleculeView is a struct that conforms to View and reads the theme from the SwiftUI environment. Its private tile method turns one action into a child node for an action-tile pattern. It collects the already used action ids into a Set, with compactMap to keep only strings. The tile's disabled flag is true when duplicates are not allowed and the action's id is already used. The method builds a dictionary of values, adds category colors only when the props carry them, and calls AtomKit.node to make the child. AtomKit is a helper defined elsewhere.

```mermaid
flowchart LR
A[props actions] --> B[tile]
C[usedActionIds] --> B
B --> D[action-tile node]
```

## The body
Lines: 22-37
The body reads the label, which defaults to Actions, and the list of actions. It draws a VStack with a muted caption through AtomKit.typo and a StackRenderer whose props are a horizontal, wrapping, small-gap stack of the tiles. The tiles are not drawn directly: the code maps every action to a node, and the stack renderer builds the views. This reuse of other renderers is composition. The container then gets full width, an atom surface padding from the theme density and an accessibility container.

## The renderer entry point
Lines: 39-46
ActionPaletteRenderer is a ViewBuilder function that wraps the view in AnyView and ignores the modifier argument. It has the same signature as every renderer in this folder, so a registry elsewhere can call it by pattern name.

```mermaid
sequenceDiagram
participant R as Registry
participant F as ActionPaletteRenderer
participant V as MoleculeView
R->>F: props and onEvent
F->>V: build view
V->>R: AnyView
```
