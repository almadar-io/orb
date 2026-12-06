## What this file is for
Lines: 1-22
This file defines MasterDetailLayoutRenderer, an organism-tier Compose renderer that shows a master list beside a detail pane on wide screens, and one at a time on narrow ones. It has the usual props, Modifier and onEvent signature.

It reads the hasSelection flag and the density tokens. The master width is the masterWidth prop with px removed and parsed as a float, turned into dp, or a token-based fallback if parsing fails. The chain of removeSuffix, toFloatOrNull and the elvis operator is the Kotlin way to handle a possible parse error without an exception.

## Slots
Lines: 23-41
slot is a composable lambda taking a key and a Modifier. It reads the named node from the props and uses when with a subject to branch on its type: a JsonObject is rendered with RenderChild, an array is rendered as a Column of children, a primitive is rendered with RenderChild, and anything else does nothing. The is checks smart cast the node in each branch. The else branch returns Unit, Kotlin's empty value.

detail picks between three cases. With a selection it draws the detail slot. With no selection but an emptyDetail node it draws that. Otherwise it centres a Select an item to view details message.

```mermaid
flowchart LR
A[hasSelection] --> B[detail slot]
C[emptyDetail] --> D[empty slot]
E[nothing] --> F[default message]
```

## Responsive layout
Lines: 42-55
AlmadarBoxWithConstraints measures the available width. When it reaches fifteen times the large button height, a Row shows the master slot at a fixed width, a vertical divider and the detail with a weight of one, so both are visible. On narrow widths, when there is a selection only the detail is shown, filling the space, and otherwise only the master. The runtime owns the selection through hasSelection, so a back action is an event that clears it.

```mermaid
stateDiagram-v2
MasterOnly --> DetailOnly : hasSelection true
DetailOnly --> MasterOnly : hasSelection false
```

The shell resolves this renderer by pattern name. RenderChild, AlmadarDivider and AlmadarBoxWithConstraints are defined elsewhere in the package.
