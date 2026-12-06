## What this file is for
Lines: 1-29
This file defines FloatingActionButtonRenderer, the Compose renderer for the floating action button pattern, in the molecules tier of the Android shell. It follows the standard renderer signature: props as a JsonElement, a Modifier, and an onEvent callback taking an event name and optional payload.

The top of the function reads the pattern's props through helper accessors defined elsewhere: an actions array filtered with mapNotNull so only JSON objects remain, plus single-button props such as action, icon, variant, label and position. The position string is turned into two alignments with if and else expressions: endsWith picks the horizontal alignment and startsWith picks the vertical arrangement. In Kotlin if is an expression, so it can be assigned directly to a val.

Compose state appears next. var expanded by remember { mutableStateOf(false) } creates state that survives recomposition. The by keyword is property delegation, so reading and writing expanded reads and writes the underlying state object, and changing it triggers a redraw.

```mermaid
flowchart LR
A[props] --> B[actions]
A --> C[position]
B --> D[expanded state]
```

## Single button or speed dial
Lines: 30-65
A Column fills the screen with padding and the computed alignment. If there are no actions and an icon is set, one AlmadarFab is drawn, sending the declared action through onEvent with the actionPayload from props.

When actions exist, two things happen. If expanded is true and there is more than one action, each action becomes an AlmadarButton. Its callback is a lambda that collapses the menu and then calls onEvent with the item's event and an envelope built by eventEnvelope. The underscores mark ignored lambda parameters.

Then the main button is chosen. With exactly one action it is a direct FAB for that action. With several, the FAB is local only: its action is the constant ALMADAR_LOCAL_ACTION and its lambda just flips expanded, so the toggle never reaches the runtime. The icon switches between plus and x, and the variant between primary and secondary.

```mermaid
stateDiagram-v2
[*] --> Collapsed
Collapsed --> Expanded : tap plus
Expanded --> Collapsed : tap x
Expanded --> Collapsed : pick action
```

The shell's renderer registry calls this function when the kernel emits a floating action button node.
