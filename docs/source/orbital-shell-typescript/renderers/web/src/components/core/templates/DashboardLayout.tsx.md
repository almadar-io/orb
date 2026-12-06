## What this file is for
Lines: 1-54

DashboardLayout is the app shell template: a navigation area, a top header with search, actions, notifications, a theme toggle and a user menu, and a main content region. It supports five layout modes. The file also holds the navigation link components that the shell uses. It sits in the templates folder of the web renderer, above the organisms.

The imports show its dependencies: react-router-dom for Link and useLocation, many core atoms, the event bus and navigation stack hooks, an authentication context hook, a current page path context, and the TopNavItem, Menu, Drawer and PageTransition molecules. The file starts with a 'use client' directive.

NavItem is an exported interface with a label, an href, an optional icon, an optional badge and optional children of the same type, so it is a recursive type that describes a nav tree.

resolveActiveNavHref is a plain function that decides which single link reads as active. A long comment explains why: if every item decided its own activeness by checking whether the path starts with its href, a parent whose href is a prefix of a sibling's href would be highlighted along with that sibling. The function loops over items and their direct children, returns at once on an exact match, and otherwise keeps the longest matching prefix in a local variable. So the most specific link wins, and only one is active.

## Types for the props
Lines: 56-182

NotificationItem describes one row of the bell dropdown. TopBarAction is a generic top bar button with an icon, an optional label, an optional event key, an optional navigatesTo URL, a badge and a variant. The comments explain that the event is typed as EventKey so that the pattern scanner marks the prop as an event list and the validator can check it against the events a trait sends and listens for. DashboardUser has a name, an optional email and an optional avatar.

DashboardLayoutProps lists the app name, logo, navigation items, user, header actions, search settings, top bar actions, user menu items, full-bleed and sticky header flags, notifications, a bell click event, a theme toggle flag, sidebar footer and content, the active path, a sign-out callback, the layout mode and children. The layoutMode is a union of five strings: sidebar, topnav, bottomnav, minimal and drawer. Several props come in pairs, a declarative event key and a React callback, so the template works both when rendered from a program and when used directly in React.

## State, measuring and routing
Lines: 184-322

The component destructures its props with defaults. It gets the event bus, the nav stack and the translation function. Boolean flags are computed: search is enabled by a flag, an event or a callback, and notifications are enabled only when the prop is an array, so null hides the bell. The unread count is the number of items whose read flag is not true.

Three handlers send events or navigate. handleSearchSubmit emits UI plus the search event with the typed value and calls the callback, and handleTopBarActionClick emits and navigates, each independently optional.

For responsiveness the code measures the layout root with a ResizeObserver inside an effect and stores the width in state. A comment explains that using measured width with inline styles makes the drawer work no matter whether the consumer's CSS build emits container query classes. Three tiers follow from the width: a full sidebar at or above 1024, a 64 pixel icon rail between 768 and 1024, and an off-canvas drawer below 768 or in drawer mode. The effect returns a cleanup function that disconnects the observer. Another effect closes a stale open drawer after leaving the off-canvas range.

The active path is resolved in a fixed order, which a comment states: the explicit prop, then the page path context, then the router location. An empty string is treated as missing through the or operator. resolveActiveNavHref runs inside useMemo. An effect on the active path closes menus and moves focus to the main region on a route change but not on the first render, using a ref that remembers the previous path. Another effect registers the nav items with the nav stack so breadcrumbs can name pages. The user comes from the prop or falls back to the auth context, with a display name derived from the email.

## The page structure
Lines: 324-749

useDialogBehavior is applied to the sidebar when it acts as a modal drawer, so the escape key closes it. The root Box has the container class for descendant grids, and its height class depends on the full-bleed and contained flags. A skip link, visible only when focused, comes first, then a scrim that closes the drawer.

The sidebar is an aside with an inert attribute when it is off-canvas and closed, which makes its content unreachable by focus and assistive tools. Its position is set by inline styles: a fixed or absolute drawer that slides with a transform, or a sticky in-flow column on wide screens. It contains a header with the logo and name, a nav column of NavLink components, an optional content region and an optional footer.

The right column holds the header, shown in every mode except minimal. The header includes the mobile menu buttons, the app name on phones, the top navigation, the search field with an Enter handler, the header actions, the theme toggle, the top bar actions with optional badges, the notification bell with an unread count capped at 99+, and the user menu. The user menu is built from the Menu molecule with an avatar trigger, the custom items and a sign out entry. A Drawer holds the top navigation on phones. Last come the main element, which wraps the children in PageTransition keyed by the active path, and a fixed bottom navigation bar in bottomnav mode. displayName is set after the component.

```mermaid
flowchart LR
A[DashboardLayout] --> B[Sidebar]
A --> C[Header]
A --> D[Main]
A --> E[Bottom nav]
B --> F[NavLink]
```

## NavLink and its compact form
Lines: 751-900

NavLink is a private component taking an item, the active href and a compact flag. It works out whether the item has children, whether a child is active, and whether the item itself is active. It starts expanded when a child is active, using that value to initialize its own state, so landing on a nested page does not hide its group.

A small helper style, iconClassName, picks a color by active state. In compact rail mode the item collapses to an icon: the label becomes the tooltip and aria-label, a badge sits on the icon's corner, and an item with no icon shows the first letter of its label so it never disappears. For an item with children, the compact form shows a button that opens a floating popover with child links, with an invisible full-screen layer that closes it on an outside click. For an item without children it is a plain router Link with aria-current set to page when active. The icon can be a string name or a component, and typeof tells the two apart; a component value is rendered directly as JSX by using it as the tag.

## The expanded NavLink with children
Lines: 901-977

In the full sidebar, an item with children renders a button that toggles its group. It shows the icon, the label, a badge and a chevron that rotates when open. When open, a nested column of links shows each child with its own icon, label and badge, highlighted when its href is the active one. The active color of the label is chosen through the color prop, with inherit for the active row so it takes the foreground of the colored background.

## The leaf NavLink
Lines: 979-1012

An item without children is one Link with the active style or the muted hover style, the icon, the label and the badge. aria-current marks the active page for assistive technology. displayName is set on NavLink.

## The bottom navigation link
Lines: 1014-1061

NavLinkBottom is the tab bar item used in bottomnav mode. It shows the icon with the label under it and an optional badge. A comment says children are deliberately not rendered, since a fixed-height tab bar has no room for a flyout and tab bars are flat. It compares the item href with the active href, and marks the active tab with the primary color. displayName is set at the end.

How the crate uses it: the templates index re-exports DashboardLayout with its props and NavItem types. A std layout atom in the language packages forwards its knobs to this component, and the component registry maps the dashboard layout name to it.
