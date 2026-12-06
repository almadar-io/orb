## What this file is for
Lines: 1-62
This file renders the document-details pattern for the Dioxus renderer: a card showing the fields of one record, where fields can be edited in place when a commit event is declared. DocumentDetailsRenderer is a unit struct with an associated constant NAME, and three constants name private events: EDIT, DRAFT and COMMIT, each ending in a colon so the field name can follow.

DetailsProps derives Props, Clone and PartialEq, which Dioxus needs to compare props between renders. It carries the props, an optional entity Value, an owned view and the registry.

Small helpers follow. arr wraps a Vec in Value::Array. text builds a typography spec. field_name reads name or key. truthy matches on Option of Value and returns a boolean by kind: null is false, numbers are false at zero and any other kind is true. A match on all the variants of Value shows how an enum is handled exhaustively.

## Classifying a field
Lines: 64-101
is_empty treats a missing value, null and an empty string as empty. kind_of decides how a field is shown. It uses an explicit kind, an image type, a non-empty options list, a boolean value or format, an array or relation value, and otherwise text. matches! is a macro that evaluates to true when a value fits a pattern. The ordered ifs make the rules a priority list.

label_for looks a value up in an optional label table and falls back to the value itself, a chain of and_then, map and unwrap_or_else.

```mermaid
flowchart LR
A[field] --> B[kind_of]
B --> C[image]
B --> D[select]
B --> E[boolean]
B --> F[readonly]
B --> G[1 more kind]
```

## The Details component and its adapter
Lines: 103-180
Details is a function component. It keeps the current draft in a signal made with use_signal, holding an optional pair of field name and text. It collects the fields that have a name, and returns an empty element when there are none. The entity defaults to an empty object.

The adapter is an EventSink made with Callback::new and a move closure. It handles three prefixes with strip_prefix. EDIT seeds the draft with the current value read by get_path. DRAFT updates the draft text. COMMIT clears the draft, builds the new value from a checked flag or from a trimmed string, returns early if nothing changed, and otherwise sends the commit event with a patch object holding the id and the changed field. Other events pass through to the outer sink.

The code then clones the owned view, replaces its sink with the adapter, and takes a borrowed view from it, so child patterns talk to the adapter first.

```mermaid
stateDiagram-v2
[*] --> Showing
Showing --> Editing : edit event
Editing --> Editing : draft event
Editing --> Showing : commit event
```

## Rendering each kind of value
Lines: 182-383
The closure chip builds a badge for one item of a relation, or a clickable box wrapping a badge when a relationEvent is declared, with an actionPayload carrying the field, id and name. The closure render_value chooses a spec by the field kind: an image or a dash, a switch for booleans, and a select for options. Each arm of the match returns a spec early, and a final empty arm falls through to the other kinds.

Read-only fields and fields with no commit event show arrays as chips, a relation as a chip, or formatted text. An editable field shows an input while it is in draft, and otherwise a button-like box that sends the edit event when clicked. A dash stands for an empty value.

## The card and the trait implementation
Lines: 385-492
The rows are built by mapping each field to a vstack with an optional icon, a muted caption label and the rendered value. The card is a bordered card spec with a heading, from the props or a translated default, and the rows. The registry renders it with the adapter view.

DocumentDetailsRenderer implements DioxusPatternRenderer. Its render method takes an entity from the props key entity when it is not null, and otherwise from the entity argument, using filter, cloned and or_else. The registry module registers this renderer, and the card, badge, switch, select and input patterns do the drawing.
