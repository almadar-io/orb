## What this file is for
Lines: 1-19

This file renders the activity rail in its compact phone form. The comment names the web counterpart, ActivityRail.tsx, so the Android renderer is a twin of the web one. It lives in the molecules folder of the Compose shell and takes props as JSON, a Modifier and an onEvent callback.

## The rail
Lines: 20-31

ActivityRailRenderer reads the items array as JSON objects, the id of the active item and the name of the change event. It draws a Column with a small token gap between rows. For each item it draws one AlmadarButton, a helper defined elsewhere, filling the width, with the item label and icon. The active item uses the primary variant and the others use ghost, so the choice of look comes from a plain comparison of ids.

Each button carries a payload built with almadarJson holding the id, and the button's event name is the change event. The comment says picking emits the UI event with an id field, so the kernel learns which item was chosen and the renderer keeps no selection state of its own. The active id comes back down through the props on the next render. After the items, AlmadarNode draws the optional footer node, which may be any render tree.

```mermaid
flowchart LR
A[items prop] --> B[AlmadarButton per item]
B -->|onChange with id| C[onEvent]
D[footer prop] --> E[AlmadarNode]
```

The pattern registry, defined elsewhere, maps the pattern name to this function.
