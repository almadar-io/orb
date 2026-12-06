## What this file is for
Lines: 1-43
This file renders the header pattern for the Dioxus renderer: the top bar of an app, with a menu toggle, a brand, optional navigation, search, actions and a user button. The header comment says it is ported from Header.tsx. HeaderRenderer is a unit struct with an associated constant NAME.

The imports reach into the dashboard_layout template for helpers, such as box_class, ghost_button_spec, slot, stack_class and truthy, so layout code is shared between templates and molecules. look_style maps a look name to extra classes, with a match on a string slice. logo_image builds an image spec for a logo, with fit and size classes.

## Reading props and the class
Lines: 45-76
render reads many props: the brand name, which defaults to KFlow, the sticky flag, variant, look, menu flags, search flag and event names for menu toggle, user click and logo click. Empty event names are filtered out, so an empty string means none.

The class joins fixed classes with cn: sticky, hidden on large screens for the mobile variant, the look classes and the className prop.

```mermaid
flowchart LR
A[props] --> B[class string]
A --> C[brand nodes]
A --> D[toggle]
A --> E[search]
A --> F[user button]
```

## Brand and menu toggle
Lines: 78-163
The logo node comes from the logo slot, or the logoSrc prop. A match on a slot value handles a string as an image source and any other value as a node. name_node uses bool then to build a typography only when the name is not empty. The brand nodes are the logo chained with the name, with Option implementing IntoIterator so chain accepts it directly.

The toggle button shows a menu or close icon and a translated aria-label, and sends the onMenuToggle event through the action field. The brand is a link button when a brand href is given. Otherwise it is a div that acts as a button when onLogoClick exists, with the role, tab index and aria-label set through then_some, and an onclick closure that calls emit_empty_event.

## Navigation, search and user button
Lines: 165-252
For the desktop variant with navigation items, each item becomes a top-nav-item spec drawn by the registry, inside a centered navigation div. Search is a search-input spec with a placeholder and an optional event. The actions come from a slot.

The user button shows an avatar when the avatar has a source. Otherwise it shows initials, taken from the avatar, from the first character of the user name uppercased, or the letter U as the last fallback. A chain of and_then, filter, or_else and unwrap_or_else expresses that priority list. A match on the source decides whether the children are an avatar spec or a text label.

## The header element
Lines: 254-269
The output is a header element with the class and the shared root attributes. It holds the left part with the toggle and brand, the optional center and search, and a right part with the actions and the user button. The registry module registers HeaderRenderer under header, and app layouts use it as their top bar.

```mermaid
sequenceDiagram
participant U as User
participant B as toggle button
participant S as sink
U->>B: click
B->>S: onMenuToggle event
```
