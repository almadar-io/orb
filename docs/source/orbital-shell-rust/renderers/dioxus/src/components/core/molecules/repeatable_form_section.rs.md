## What this file is for
Lines: 1-43
This file renders the repeatable-form-section pattern, a form block where the user can add, remove and reorder rows. Three string constants, ADD, REMOVE and MOVE, name private events with a repeatable prefix. The renderer's render method is short and wraps a RepeatableBody component that holds the logic.

RepeatableBodyProps carries props, view and registry. Because a Dioxus component can only take owned, comparable props, the view is converted with to_owned before it is passed.

```mermaid
flowchart LR
A[RepeatableFormSectionRenderer] --> B[RepeatableBody]
B --> C[wrapped sink]
B --> D[item rows]
C --> E[real sink]
```

## Small spec builders
Lines: 44-93
text takes impl AsRef<str>, which accepts either a String or a str slice, and returns a Value. typography and button build specs from plain arguments, and button accepts a Vec of extra field pairs added with extend. item_id matches the Value enum to turn a string, int or number id into a String, with an empty string for any other shape. The remaining constants hold class strings for stacks, rows and the card.

## Reading props and the wrapped sink
Lines: 94-170
RepeatableBody reads many options: section type, title, items, min and max counts, reorder, read only, audit info and three optional event names. can_add uses is_none_or on an Option, so no maximum means unlimited. can_remove is false at the minimum count.

wrapped is a Callback that receives the private events. A match on the event string handles the three names. ADD sends the optional onAdd event and then SECTION_ADDED. REMOVE sends onRemove with a cloned payload and then SECTION_REMOVED, and MOVE sends onReorder. Unknown names are ignored by the underscore arm. let else returns early if there is no real sink. The control view is built with for_source so buttons inside use this callback.

The add payload carries the section type, the index, and optionally the current state if tracking is on. Two button specs, one secondary in the header and one primary for the empty state, share the payload. render_item_lambda is defined elsewhere and turns the renderItem prop into something that can be applied to an item.

```mermaid
sequenceDiagram
participant B as button
participant W as wrapped
participant S as sink
B->>W: repeatable add
W->>S: onAdd event
W->>S: SECTION_ADDED
```

## The rsx rows
Lines: 171-237
The header shows the title and count, and the add button if allowed. When there are no items an empty card appears. Otherwise a for loop with enumerate draws each item. Inside, a block builds the id, audit text, a remove payload and up and down payloads where toIndex is the index minus or plus one. The rendered item comes from the lambda through map, so it is None when no lambda exists.

Each row has an optional audit line, move buttons disabled at the first and last row, the rendered content drawn with the normal view, and a trash button. The key attribute uses the item id so Dioxus keeps row identity.

## Validation text and use
Lines: 238-243
If the count is below the minimum, a warning caption is shown: a translated text when the minimum is one, and a formatted sentence otherwise. The registry maps the pattern name to the renderer, and the helper functions come from orbital_core and the renderer module defined elsewhere.
