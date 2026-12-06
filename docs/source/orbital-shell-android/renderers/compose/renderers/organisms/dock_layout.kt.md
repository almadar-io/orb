## What this file is for
Lines: 1-25
This file defines DockLayoutRenderer, an organism-tier Compose renderer for an IDE style layout: a rail, a sidebar, a main area, a secondary sidebar, a bottom panel, a status bar and top bar actions. It begins with a private top level function, dockCollapsed, which reads a boolean from the props object or falls back to a local value. The private keyword limits it to this file, like a Rust function without pub.

The renderer has the usual props, Modifier and onEvent signature.

## Slots and collapse state
Lines: 26-57
A lambda named node reads a key from the root object and treats JsonNull as absent with takeIf. The seven regions are read into rail, sidebar, main, bottomPanel, statusBar, secondary and topBarActions. Local remember state keeps collapsed flags for sidebar, bottom and secondary panels, which of the drawers is open, and which left view is shown. dockCollapsed prefers the host's props, so the runtime can control collapse and the local flags work as a fallback when it does not.

toggle is a composable lambda that draws a ghost button with an open or closed icon. Pressing it updates the local flag and, if an event name was declared, sends it with a collapsed payload.

```mermaid
flowchart LR
A[props collapsed] --> C[collapsed value]
B[local state] --> C
C --> D[show or hide panel]
```

## Compact layout with drawers
Lines: 58-127
AlmadarBoxWithConstraints decides compact mode from the compact prop, or from the width being below the large breakpoint. With no main node the children render plainly. In compact mode a top bar holds a menu button, buttons for the bottom and secondary panels, and the topBarActions node, above the main area and an optional status bar.

When a drawer is open, a scrim fills the screen and a side panel slides in at the start or the end, up to 85 percent of the width. Its header shows a title, a back button when the left drawer is showing a panel under a rail menu, and a close button. The body is a scrollable Box that picks the rail or sidebar, the secondary node or the bottom panel through a when on the drawer name.

```mermaid
stateDiagram-v2
Closed --> Left : menu
Closed --> Secondary : right panel
Closed --> Bottom : bottom panel
Left --> Closed : close
```

## Wide layout with weights
Lines: 128-184
In wide mode the sidebar, bottom and secondary shares are integers from props, clamped between 1 and 99 and used as Compose weights. A Column holds a Row on top with the rail, sidebar with a toggle, main area and secondary sidebar with a toggle, then a bottom panel with its own toggle, and the status bar. When a panel is collapsed its weight disappears and the main area takes all the room.

The shell resolves this renderer by pattern name. AlmadarNode, AlmadarDivider and AlmadarBreakpoints are defined elsewhere in the package.

```mermaid
sequenceDiagram
User->>Toggle: tap
Toggle->>Local state: flip collapsed
Toggle->>onEvent: collapsed event
```
