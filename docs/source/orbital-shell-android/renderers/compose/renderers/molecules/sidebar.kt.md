## What this file is for
Lines: 1-35
This file defines SidebarRenderer, a vertical navigation column with a brand header, collapse control, items, badges and optional footer. It is a molecule in the Android shell with the usual signature of props, modifier and onEvent.

The function reads the items and the event names collapseChangeEvent, closeEvent and logoClickEvent, and a brand name defaulting to KFlow. Collapse state is controlled or uncontrolled. internal is local remembered state starting from defaultCollapsed, and collapsed uses the collapsed prop when the program supplies it and the internal value otherwise. toggle is a lambda that flips the internal value only when the program does not control it, and always sends the collapse event with the new state when an event name exists.

```mermaid
flowchart LR
A[collapsed prop] --> C[collapsed]
B[internal state] --> C
C --> D[toggle]
```

## Layout and header
Lines: 36-72
A chain shows a skeleton while loading and an error text on error. Otherwise a Column takes a narrow width when collapsed and a wide one otherwise, fills the height and uses the card background. The header Row draws an optional logo node, then a brand button that shows only the icon when collapsed and sends the logo click event when one exists, then a collapse button with a chevron that points the way the sidebar will move, and a close button when showCloseButton is true. Each of these is local when it has no event, so it does not send anything.

## Items and footer
Lines: 73-113
A scrolling Column lists the items. For each, almadarNavigate, defined elsewhere, produces a route with an event and a payload. The active flag reads active or isActive, and a badge is read as a scalar. The button shows its label only when expanded, is primary when active, and sends its route event with an envelope that carries the payload. Danger badges appear only when expanded. Each row is tagged with verificationContainer for tests.

At the bottom, if a footer or user section exists, a divider and a Row hold both through AlmadarNode, which draws a JSON node. The renderer registry of the shell maps the sidebar pattern to this function.

```mermaid
sequenceDiagram
participant User
participant Button
participant Sidebar
participant Runtime
User->>Button: tap collapse
Button->>Sidebar: toggle
Sidebar->>Runtime: onEvent collapseChangeEvent
```
