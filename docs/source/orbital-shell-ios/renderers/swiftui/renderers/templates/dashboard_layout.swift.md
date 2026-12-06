## What this file is for
Lines: 1-32
This file draws the dashboard layout template for the iOS shell's SwiftUI renderers: an app frame with a header, navigation as a sidebar, drawer, top bar or bottom bar, and a content area. The tier comment says templates are content only: the file arranges slots and children and holds no business logic.

DashboardLayoutTemplateView is a View struct with props, an onEvent closure and the theme from the environment. It also reads horizontalSizeClass from the environment, which SwiftUI sets to compact on narrow screens. Three State values keep local flags: menuOpen, searchOpen and expanded, a set of open nav group keys.

Computed properties read the data: the layoutMode prop (default sidebar), the navItems array, the app name, a compact flag, and offCanvas, which is true on compact screens or in drawer mode. activeHref finds which nav href matches the current path. For each item and each child href it returns an exact match at once, and otherwise remembers the longest href that is a path prefix, followed by a slash. The where clause on the inner for loop skips empty hrefs.

## The body
Lines: 34-58
body shows the header unless the mode is minimal. When the menu is open on an off-canvas layout, it shows the navigation in a panel below the header. Below that, an HStack shows the sidebar when the mode is sidebar and not off-canvas, and a VStack with the children drawn by RenderChild, defined elsewhere. A bottom bar is drawn last in bottomnav mode.

```mermaid
stateDiagram-v2
[*] --> Sidebar
[*] --> Drawer
[*] --> TopNav
[*] --> BottomNav
[*] --> Minimal
Drawer --> Sidebar : wide screen
```

## Sidebar, brand and navigation
Lines: 60-161
sidebar stacks a brand row, a divider, the navigation, optional sidebarContent and sidebarFooter slots, with a fixed width, surface image and backdrop helpers, a trailing border and the label Main navigation. brand draws the logo from the logo prop or the first letter of the app name in a rounded square.

navigation lists the nav items with ForEach. navRow is a recursive function returning AnyView: it can call itself for children, and AnyView is needed because a recursive opaque return type is not allowed. For an item without children it draws a button whose event and href come from AtomKit.navigate. For a group it draws a local button that toggles the key in the expanded set. The group is also open when a child is active. A badge may follow, and nested rows are indented.

```mermaid
flowchart LR
A[navItems] --> B[navRow]
B -->|leaf| C[Route button]
B -->|group| D[Toggle button]
D --> B
```

## The header
Lines: 163-244
header is a ViewBuilder property. It reads whether a search is available, the notifications and the unread count, and the user. The row shows a menu toggle on off-canvas layouts, the app name or brand, the top navigation items in topnav mode through TopNavItemRenderer, a search input, header actions, the theme toggle, top bar actions, a notification bell with an unread badge capped at 99+ and a user menu. On compact screens the search input is hidden behind a toggle button. Many of the buttons are local, so they never reach the runtime.

## Menus, actions and bottom bar
Lines: 246-339
userMenuEntry turns a user menu action into a button, preferring a declared event and otherwise a routed one. userMenu builds a SwiftUI Menu whose content shows the name and email, the entries and a Sign out button. The sign out closure sends the declared onSignOut event, when set, and the shared AtomKit.signOutEvent, so both named and standard handlers hear it. topBarAction builds an icon button with an optional badge overlay.

bottomBar draws one StackRenderer per item with an icon and a caption, tinted primary when active, and a selected accessibility trait.

## How the rest of the crate uses it
Lines: 342-349
DashboardLayoutRenderer is a ViewBuilder function returning AnyView. Type erasure lets a registry defined elsewhere store every renderer under one signature of props, optional modifier and onEvent. The navigation, user and notification data all arrive as props from the program that mounts this template.
