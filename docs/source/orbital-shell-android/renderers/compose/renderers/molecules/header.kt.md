## What this file is for
Lines: 1-48
This file defines HeaderRenderer, the Compose renderer for an application header bar with a menu toggle, a brand, navigation items, actions and a user avatar. It sits in the molecules tier of the Android shell and uses the shared signature of props, modifier and onEvent.

The function reads the palette, the screen width from LocalConfiguration, and many props: variant (mobile by default), look, brand name, brand link, logo, navigation items, actions and the user. Two when expressions turn the look into a vertical padding token and a minimum height from LocalAlmadarDensity, so a hero header is taller than a compact bar.

```mermaid
flowchart LR
A[look] --> B[vertical padding]
A --> C[minimum height]
D[variant] --> E[visibility]
```

## Loading, error and hidden states
Lines: 49-61
An if chain returns a skeleton while loading, an error text on error, and an empty Box when the variant is mobile but the screen is at least the large breakpoint, so the mobile header disappears on wide screens. Otherwise a Surface with the card color holds a Column of the main Row and a divider.

## Menu toggle and brand
Lines: 62-100
When showMenuToggle is true, a Box shows a menu or x icon depending on isMenuOpen. If an onMenuToggle event name exists, then clickable with a button role calls onEvent with an envelope from eventEnvelope, and almadarActionTag marks the node. The then function appends a modifier conditionally. The brand Row is clickable only when brandHref exists, in which case it sends NAVIGATE_EVENT with the link as href and url. The logo may be a JSON node, drawn through AlmadarNode, or a source string drawn through ImageRenderer. The brand name follows as truncated text.

```mermaid
sequenceDiagram
participant User
participant Header
participant Runtime
User->>Header: tap brand
Header->>Runtime: onEvent NAVIGATE_EVENT
```

## Navigation, actions and avatar
Lines: 101-129
Navigation items are drawn through TopNavItemRenderer only in the desktop variant at the medium breakpoint or wider. Actions use a when over the node: null or JsonNull does nothing, an array draws each element, and anything else is drawn once. The avatar is shown if an avatar object or a user name exists, through AvatarRenderer. The Row finishes with an AlmadarDivider.

The shell's renderer registry maps the header pattern to HeaderRenderer.
