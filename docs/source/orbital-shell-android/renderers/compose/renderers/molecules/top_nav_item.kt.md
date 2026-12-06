## What this file is for
Lines: 1-29
This file defines TopNavItemRenderer, a molecule-tier Compose renderer for one entry of a top navigation bar, which may be a plain link or a dropdown of children. It has the standard signature of props, Modifier and onEvent.

It reads the item object, its children as JSON objects, the activeHref and a tone, where soft changes the active style. isActive is a lambda from a JsonObject to Boolean, true when the item is flagged active or its href equals activeHref. An item is active when it or any child is, tested with children.any. The open flag for the dropdown is remember state.

## A single entry
Lines: 30-46
entry is a composable lambda taking a target object and an on flag. It asks almadarNavigate for a route holding an event name and payload, and reads an optional badge. A Row marks the selected state through semantics and shows an AlmadarButton with the label, route event, payload and icon. Its variant is primary when active, secondary when active in soft tone, and ghost otherwise. A badge is added when present.

```mermaid
flowchart LR
A[item] --> B[almadarNavigate]
B --> C[route event]
C --> D[AlmadarButton]
A --> E[badge]
```

## Plain link or dropdown
Lines: 47-76
When there are no children the item is drawn with entry. Otherwise a ButtonRenderer is called directly with a JSON description built by almadarJson: label, a chevron-down right icon, the item icon, a variant that follows the active state, and a local action. The click handler sets open to true. A DropdownMenu shows while open, holding one AlmadarButton per child. Each child button closes the menu and then forwards the event with an envelope taken from the button's actionPayload.

```mermaid
sequenceDiagram
User->>ButtonRenderer: tap parent
ButtonRenderer->>DropdownMenu: open
User->>AlmadarButton: tap child
AlmadarButton->>onEvent: navigate event
```

The shell resolves this renderer by pattern name, and helpers like almadarNavigate and VerificationIds are defined elsewhere in the package.
