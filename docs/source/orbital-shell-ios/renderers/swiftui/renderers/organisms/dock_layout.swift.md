## What this file is for
Lines: 1-39
This file draws the dock layout organism for the iOS shell's SwiftUI renderers: an IDE-like frame with an optional rail, a collapsible sidebar, a main area, a collapsible secondary sidebar, a collapsible bottom panel and a status bar. On narrow screens it switches to a compact layout with slide-in panels. The tier comment says organisms are List, Form or ScrollView fragments.

DockLayoutOrganismView is a View struct with props, onEvent and the theme from the environment. Three State booleans track local collapse state for the sidebar, bottom panel and secondary sidebar, and open holds the name of the compact panel that is open.

slot reads a named child slot from props and treats a null value as missing, through if case .null. collapsed prefers the caller's boolean prop and falls back to the local state, which is the controlled versus uncontrolled pattern. percent clamps a prop between 0 and 100 and divides by 100.

body wraps everything in a GeometryReader, which provides the available size. The layout is compact when the compact prop says so, or when the width is below the lg breakpoint.

```mermaid
flowchart LR
A[GeometryReader] -->|wide| B[desktop]
A -->|narrow| C[compactDock]
```

## Small building blocks
Lines: 41-68
control builds a ghost icon button. It creates a var dictionary of props, adds an actionPayload with the collapsed flag when one is given, and returns a ButtonRenderer whose closure calls the action closure given by the caller. The action parameter is escaping, since it outlives the call. A button without an event name is marked local.

edge draws a divider, vertical or horizontal. gutter is a narrow column holding one control, used to expand or collapse a panel.

## The desktop layout
Lines: 70-136
desktop works out which panels are shown and their sizes: a percentage of the size, never below a minimum from the props. It returns a VStack. The top part is an HStack with the rail, the sidebar with its gutter, and the main row. Below come a bottom panel toggle bar, the bottom panel itself when shown, and the status bar. Each panel is wrapped in AlmadarBoundedScrollView and drawn through RenderChild, helpers defined elsewhere.

mainRow places the main slot, which takes the remaining width, then the secondary sidebar gutter and panel on the right.

A control press calls a closure that sets the local flag to the shown value. Because the shown value already combines the prop and the local state, the first press collapses a panel, and the event named in props lets the caller drive collapsing too.

```mermaid
flowchart LR
A[Rail] --> B[Sidebar]
B --> C[Main]
C --> D[Secondary sidebar]
C --> E[Bottom panel]
```

## The compact layout
Lines: 138-200
compactDock is a ZStack. The lower layer is a VStack with a top bar when any side slot exists, the main area and the status bar. When open is not empty, a panel is drawn above it.

topBar shows a menu button for the rail or sidebar, a bottom panel button, a secondary sidebar button and the topBarActions slot. Each button sets open to left, bottom or secondary. panel picks the content and a title for the open name, and shows a scrim colour that closes the panel when tapped, then a card with a title, a close control and the content. It is marked with the modal accessibility trait and a dialog shadow.

```mermaid
stateDiagram-v2
[*] --> Closed
Closed --> Left : menu
Closed --> Bottom : bottom button
Closed --> Secondary : side button
Left --> Closed : scrim or close
```

## How the rest of the crate uses it
Lines: 203-210
DockLayoutRenderer is a ViewBuilder function returning AnyView. Erasing the type lets a registry defined elsewhere store every renderer under one signature of props, optional modifier and onEvent.
