## What this file is for
Lines: 1-33
This file renders the change-list pattern, a list of cards that show what was added, modified or removed. It sits in the core molecules folder of the Dioxus renderer crate and builds specs for other patterns instead of drawing elements. ChangeListRenderer is a unit struct with a NAME constant.

Change is a struct with a static string kind, a title, a description, and before and after texts. kind_of maps a string to one of three static strings or None. Returning a static string slice means the kind needs no allocation and can only be one of the known values.

## Reading changes and small spec helpers
Lines: 34-84
change_of builds a Change from a Value, using the question mark operator so a missing type or title gives None. The description, before and after fall back to empty strings. text builds a typography spec with optional color and weight. diff_box builds a box spec holding a label caption and a monospace caption for a before or after body, through layout_box_spec, defined elsewhere.

```mermaid
flowchart LR
A[item] --> B[kind of]
A --> C[change of]
C --> D[Change]
D --> E[card]
```

## Building a card
Lines: 85-195
card matches the kind to a tuple of icon, badge variant, text class and label, with the underscore arm covering modified. The body begins with an hstack spec with an icon, the title and a badge. A description caption is added when present.

For modified changes with a before or after text, side by side diff boxes are added, with red tones for before and green tones for after, collected into a Vec and placed into another hstack. If an inspect event name is given, a ghost button spec carries the event with the title and kind as payload. The function ends by wrapping the body in a vstack inside a card spec with data attributes.

```mermaid
sequenceDiagram
participant R as ChangeListRenderer
participant C as card
participant G as Registry
R->>C: each Change
C-->>R: card spec
R->>G: vstack of cards
```

## The renderer
Lines: 196-246
The render method reads the className and builds the changes with filter_map, so invalid items are dropped silently. If the list is empty it builds an empty message box, with a test id added to the passthrough list, and renders it early. dom_passthrough, defined elsewhere, returns attribute pairs as owned strings.

Otherwise the inspect event name is read, filtering out empty strings, and a card is built per change. The fields of the final vstack spec are the passthrough pairs plus a gap, a class and the cards. The registry, defined elsewhere, uses this renderer for change-list specs.
