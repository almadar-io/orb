## What this file is for
Lines: 1-28
This file defines MenuRenderer, a dropdown menu opened by a trigger element, with items, nested sub menus, optional header and footer, and badges. It belongs to the molecules tier of the Android shell and follows the usual signature of props, modifier and onEvent.

The function reads the items and the trigger node, and keeps two pieces of Compose state: open, whether the menu is showing, and expanded, the id of the sub menu currently expanded, nullable. The trigger is rewritten with merging to add a local action and a local flag, so tapping the trigger only opens the menu and does not reach the runtime.

```mermaid
flowchart LR
A[trigger] --> B[open state]
B --> C[DropdownMenu]
```

## The recursive Entry
Lines: 29-70
Entry is a composable local function declared inside the renderer, so it can read open, expanded and props directly as closures. It takes an item, an index and a depth. A divider item draws a divider. Otherwise it builds an id from the item id or from the label and index, reads sub menu children, an event and an href, and chooses a route: the event, or NAVIGATE_EVENT when only a link exists.

If the item has children it draws a local button that toggles expanded and shows a chevron down or right. Otherwise it draws an AlmadarButton whose callback closes the menu, forwards the event through onEvent with an envelope from eventEnvelope, and also sends NAVIGATE_EVENT when both an event and a link exist. A badge follows if set. Finally, when the item is expanded, Entry calls itself for each child at depth plus one, which indents them. Recursion works well for trees of unknown depth.

```mermaid
flowchart LR
A[Entry] --> B[button]
A --> C[sub menu toggle]
C --> A
```

## The dropdown
Lines: 71-83
A Box holds a clickable trigger that opens the menu, and a DropdownMenu from Material 3 shown when open is true. onDismissRequest closes it. Inside, a Column draws the optional header, every item through Entry at depth zero, and the optional footer. The renderer registry of the shell maps the menu pattern to this function.
