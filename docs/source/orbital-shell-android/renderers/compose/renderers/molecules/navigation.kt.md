## What this file is for
Lines: 1-22
This file defines NavigationRenderer, a list of navigation buttons that can run horizontally or vertically, with optional drop down sub menus and badges. It is a molecule in the Android shell, with the usual signature of props, modifier and onEvent. The OptIn annotation covers FlowRow. The function reads the items and the orientation.

## One entry
Lines: 23-65
entry is a composable lambda, declared as a val of type function from JsonObject to Unit marked Composable. It lets the same drawing code serve both layouts. For an item, almadarNavigate, defined elsewhere, produces a route holding an event name and a payload. subs are the sub menu objects, badge is an optional scalar, and variant is primary when the item is active and ghost otherwise. Inside the lambda, var open by remember keeps whether this entry's drop down is showing, since Compose state works inside a composable lambda.

The button is chosen by an if chain. With sub items, it is a local button that opens the menu. With a route event, it is an AlmadarButton that sends the event with the payload through onEvent. Otherwise it is a local button with an empty callback. A danger badge is drawn when set.

If sub items exist, a DropdownMenu appears when open is true. Each sub item becomes a button that closes the menu and forwards the event with an envelope, or a local button that only closes the menu.

```mermaid
flowchart LR
A[item] --> B[sub items]
A --> C[route event]
A --> D[local only]
```

## Choosing the layout
Lines: 66-83
A chain handles states in order: a list skeleton while loading, an error text on error, a Column when vertical, and a wrapping FlowRow otherwise. Both layouts call entry for each item.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Error : error set
Loading --> Vertical : vertical
Loading --> Horizontal : default
```

The shell's renderer registry maps the navigation pattern to this function.
