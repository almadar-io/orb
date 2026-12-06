## What this file is for
Lines: 1-23
This file defines SidePanelRenderer, a panel that slides in from the right or left edge with a title, a close button and scrolling content. It is a molecule in the Android shell with the usual signature of props, modifier and onEvent. The imports add vertical scroll support.

The function reads the close event, from closeEvent or the older onClose prop, using a default argument that is itself a call. right is true when the position prop equals right.

```mermaid
flowchart LR
A[closeEvent] --> C[close event name]
B[onClose] --> C
```

## Open and closed
Lines: 24-46
If isOpen is false, the function returns an empty Box using the passed modifier, so nothing is drawn but the layout slot exists. Otherwise a full width Box aligns the panel to the top end or top start, depending on right, using the if expression for contentAlignment. The panel is an AlmadarPanel with the material flag, a maximum width and an accessibility label.

Inside, the header Row shows the title, weighted to take the remaining width, and a ghost close button with an x icon. The close button sends closeEvent through onEvent, or is marked local when no event is declared, so it does not emit. After a divider, a Column holds the child nodes. It uses almadarPageBounded and verticalScroll with rememberScrollState, so tall content scrolls inside the panel. Each child is drawn through RenderChild at full width.

```mermaid
stateDiagram-v2
[*] --> Closed
Closed --> Open : isOpen true
Open --> Closed : isOpen false
```

Whether the panel is open comes from props, so the program controls it. The renderer registry of the shell maps the side panel pattern to this function.
