## What this file is for
Lines: 1-60
This file is the native Dioxus body of the dashboard-layout pattern, ported from DashboardLayout.tsx according to its doc comment. It sits in the templates folder of the core components in the Dioxus renderer of the Rust shell. It builds an application shell with a sidebar, a header, a main area and an optional bottom navigation.

It is also the shared helper home for the other templates. Several functions are pub(crate): box_class joins a transparent base class with extra classes, stack_class makes flex row or column classes, ghost_button_spec builds a ghost button spec with children and extra fields, truthy mimics JavaScript truthiness on Value, and slot reads a prop only when it is truthy. The function slot has a lifetime parameter named a, tied to both the props reference and the returned reference, so the returned value cannot outlive the props it points into. The auth layout imports these helpers.

```mermaid
flowchart LR
A[box_class] --> D[DashboardLayout]
B[stack_class] --> D
C[slot] --> D
D --> E[auth_layout]
```

## Small spec builders and the active link
Lines: 62-138
icon_spec, text_spec and badge_spec build specs for icons, text and badges. badge_text reads a badge field and returns text only for a non-empty string or a non-zero number, using match arms with guards on the shape of the Option.

active_href picks which navigation entry is current. For each item it collects the item's own href and its children's hrefs. An exact match returns immediately. Otherwise a href that is a path prefix of the current path, followed by a slash, is remembered if it is longer than the best so far. is_none_or on Option states that rule in one call. This longest-prefix rule makes a nested route highlight its parent section. empty_payload builds an empty object, and is_local_route tells a path or anchor from an external link.

## Links and the NavLink component
Lines: 140-230
nav_anchor builds an anchor element. Its onclick closure takes a cloned target, and when a navigation sink exists and the route is local it prevents the default action and calls the sink, so the app navigates without a page reload. It can also close a menu through an optional Signal of bool. aria-current is set with then_some, which gives Some only when the item is current.

LayoutProps and NavLinkProps derive Props, Clone and PartialEq. NavLink is a component. It reads the label, href and children of an item, works out whether the item or any child is active, and keeps an open signal that starts true when a child is active. It chooses icon and state classes.

## The compact rail
Lines: 231-345
When the compact flag is set, the link is drawn as an icon mark: an icon or the first letter, with an optional badge. A link without children becomes a single anchor with the label as its title. A link with children becomes a button that opens a flyout list.

The flyout items are built with an iterator map and collected into a Vec of Elements. The toggle button is rendered through render_with_local_sink with a handler closure. It handles only the event named local toggle, flips the open signal and returns true, and returns false for any other event so the outer sink handles it. Signals are Copy, so the closure copies the signal into itself with move. A full-screen invisible layer closes the flyout when clicked.

```mermaid
stateDiagram-v2
[*] --> Closed
Closed --> Open : local toggle
Open --> Closed : local toggle
Open --> Closed : click outside
Open --> Closed : child link click
```

## The full link and bottom links
Lines: 347-545
In the wide layout, a link without children is one anchor with icon, text and badge. A link with children renders a toggle button with a chevron that rotates when open, and below it an indented group of child anchors when open. Each child is built in the same way, with classes that depend on whether it is active.

bottom_link builds one entry of the bottom navigation: an icon above a small label, with an active tint, and the same anchor function.

## Helpers for the header menu
Lines: 547-584
initials_of splits a name on spaces, takes the first character of each part, and keeps two. It takes characters, so it works with any alphabet. action_item converts a user menu action into a menu item object. It builds an id from the event or route and the index, copies icon, danger variant, event and href when present, and inserts them into a ValueMap one by one.

## The DashboardLayout component
Lines: 586-669
DashboardLayout is the main component. It keeps two signals, for the sidebar and the search box. It reads many props: app name, navigation items, layout mode, full-bleed flag, theme toggle, search, notifications, top bar actions, user menu items and the current path. The unread count is computed with filter and count over the notifications.

Responsive behaviour is derived from the viewport width in the view. Under 768 is mobile, a drawer mode forces an off-canvas sidebar, and 768 to 1023 is a rail. The layout mode string decides which parts are shown. A skip link is built for keyboard users, and brand_mark is a closure that renders the logo or the initial.

## Sidebar
Lines: 671-800
The sidebar is built only when the mode needs it. Its class and inline style slide it in and out when off-canvas. It has a head with the brand and, off-canvas, a close button that sets the sidebar signal to false through a local sink. The nav holds one NavLink component per item, each given a key made from the index and href, and the compact flag when in rail mode. Optional sidebarContent and sidebarFooter slots are rendered by the view. The aside gets the inert attribute when it is off-screen so it cannot take focus. When there is no sidebar the code returns an empty rsx.

```mermaid
flowchart LR
A[layout mode] --> B[sidebar]
A --> C[header]
A --> D[bottom nav]
B --> E[NavLink]
```

## Header parts
Lines: 802-966
The header is built when the mode is not minimal. It makes a menu button that opens the sidebar, a phone title, a drawer brand, a top navigation made from top-nav-item specs and a search box with an optional search event. On mobile a toggle button shows or hides the search box using the search signal. Each of these parts is an Option made with bool then, and the final rsx places only those that exist.

## Header actions and user menu
Lines: 967-1157
The theme toggle, the header actions slot, the top bar actions and a notification bell are built next. Each top bar action becomes a ghost button with an optional icon and badge, and its local sink handler sends the declared event with an empty payload and calls the navigation sink for a route. The bell shows a count capped at 99+.

The user menu is built only when the user has a name. It makes a menu spec with a header showing name and email, an avatar trigger with initials, the configured menu items and a final sign out item that sends the onSignOut event. The header rsx then places these parts in a row, with the right-hand group on the end.

## Page body and renderer impl
Lines: 1159-1245
The body reads the slot children with child_patterns and builds classes for the column, the main area and a page transition wrapper, adjusting them for full-bleed mode and for the bottom navigation. The bottom navigation is a fixed bar with one bottom_link per item. The final rsx places the skip link, a scrim shown when the off-canvas sidebar is open, the sidebar, the header, a main element with an id the skip link targets, and the children rendered through render_child.

The DioxusPatternRenderer impl names the pattern dashboard-layout and mounts the component. The crate's register.rs registers it in the templates group.
