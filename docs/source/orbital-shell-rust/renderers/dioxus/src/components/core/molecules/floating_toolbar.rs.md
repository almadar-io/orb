## What this file is for
Lines: 1-19
This file renders the floating-toolbar pattern for the Dioxus renderer: a small bar of icon buttons with optional child patterns after a divider. Its header comment says it is generated from a template by a script, so changes belong in the template and the file is regenerated.

FloatingToolbarRenderer is a unit struct with an associated constant NAME. The imports include merge_class_name and the helpers and recurse modules of orbital_core.

## Reading props
Lines: 21-38
render merges a base class with the className prop, reads the items array and a position with a default of bottom-center, copies the sink and reads the child patterns. has_children records whether child patterns exist. The registry argument is used later to render children, while the entity argument is unused.

## The toolbar markup
Lines: 39-41
The rsx block is written on one line by the generator. For each item it reads an id, a label that defaults to the id, an icon turned into a glyph by icon_name_to_glyph, and the active and disabled flags. The class gets an active modifier when the item is active.

Each item becomes a button with a title and a disabled flag. Its onclick is a move closure that captures the sink, the event name and the action name. If the item has an event, the closure sends it with an actionId payload. If it has an action, it sends that name with the item's actionPayload. Cloning the values inside the closure lets it run more than once.

```mermaid
sequenceDiagram
participant U as User
participant B as item button
participant S as sink
U->>B: click
B->>S: event with actionId
B->>S: action with payload
```

After the items, a divider and the rendered child patterns appear when children exist. The registry module registers this renderer by pattern name, and programs listen for the item events or actions.
