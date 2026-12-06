## What this file is for
Lines: 1-42
This file defines DashboardLayoutRenderer, a templates-tier Compose renderer for an application shell: a sidebar, top bar, bottom navigation or minimal frame around the page content. The tier comment says templates are content only. It has the usual props, Modifier and onEvent signature.

It reads the app name, a layoutMode defaulting to sidebar, the nav items, the user, search options, top bar actions, whether notifications exist, the current path, the user menu items and the sign out event. AlmadarBoxWithConstraints measures the space; the sidebar width is six times the large button height, compact means the width is below twice that, and offCanvas is true for drawer mode or compact widths in modes that are not minimal or bottom navigation. menuOpen is remember state that a LaunchedEffect resets to false whenever currentPath changes, so navigating closes the menu.

```mermaid
flowchart LR
A[layoutMode] --> C[offCanvas]
B[maxWidth] --> D[compact]
D --> C
```

## Navigation entries
Lines: 50-88
navEntry is a local composable function that calls itself for children. It works out whether the entry is active, by its own href or a child's, and whether it is open, using a SnapshotStateList called expanded created with mutableStateListOf. A leaf entry is an AlmadarButton whose event and payload come from almadarNavigate, primary when active and ghost otherwise. An entry with children is a ButtonRenderer with a local action whose handler adds or removes the key in expanded and shows a chevron; the semantics stateDescription says expanded or collapsed for screen readers. Badges are drawn beside the button. slotNode reads a named node and renders an object, or an array in a Row, or nothing, with a when on the type.

## The top bar
Lines: 89-182
The topBar lambda holds its own search query and searchOpen state. It computes the unread notification count by counting items whose read value is not true. The Row holds a menu toggle when off canvas, the logo slot, the app name in compact mode, a search input that sends searchEvent on submit, header actions, a theme toggle, action buttons that send their event or a NAVIGATE_EVENT with a url, a bell with a badge capped at 99 plus, and a user menu.

The user menu is a MenuRenderer built from JSON: a trigger with avatar and name, a header with name and email, and items from userMenuItems plus a Sign out item. The handler sends the declared sign out event first and then the SIGN_OUT_EVENT, so the host ends the session after the program's own reaction.

```mermaid
sequenceDiagram
User->>Menu: choose Sign out
Menu->>onEvent: onSignOut event
Menu->>onEvent: SIGN_OUT_EVENT
```

## Panels and layout modes
Lines: 183-254
navPanel is the sidebar content: nav entries plus sidebarContent and sidebarFooter slots. content draws the page children with padding and the off canvas panel on top when the menu is open. A when on layoutMode chooses the frame. topnav draws the top bar, a horizontally scrolling row of TopNavItemRenderer entries when not off canvas, and the content. bottomnav draws the content and a bottom bar of StackRenderer items with an icon and label, tinted primary when active. minimal draws only content. The default draws either top bar plus content when off canvas, or a Row with a permanent sidebar and a Column with top bar and content.

The shell resolves this renderer by pattern name. The runtime supplies currentPath and the nav items, and events flow back through onEvent.
