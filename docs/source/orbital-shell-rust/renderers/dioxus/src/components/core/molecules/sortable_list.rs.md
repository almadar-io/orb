## What this file is for
Lines: 1-25
This file renders the sortable-list pattern, a list where each row has a drag handle. In this Dioxus version the file draws the rows and handles, but it carries no drag logic, so the list is not reordered here. BOX is a class constant, and SortableListRenderer is a unit struct.

Two helper functions come first. items reads the items prop with a match: an array becomes a Vec of cloned values, a single object becomes a one item Vec, and anything else is empty. The binding item at Value::Object(_) names the matched value. item_json turns an item into a JSON string with serde_json::to_string. If that returns an error, unwrap_or_else logs it with tracing::error and returns an empty string, so a failure is reported and not hidden.

```mermaid
flowchart LR
A[items prop] --> B[rows]
B --> C[handle]
B --> D[content]
```

## The render method
Lines: 26-60
The impl of DioxusPatternRenderer names the pattern sortable-list. render builds several class strings with cn. handle_left is true when dragHandlePosition is left. lambda is the renderItem prop turned into something callable by render_item_lambda, a function from orbital_core. It is an Option, so a list without a lambda is still valid. The grip icon is a pattern_spec rendered once per row.

## The rows
Lines: 61-89
The rsx makes a root div with shared root attributes spread in. A for loop with enumerate draws each row with a key made from the index. In the row, the handle appears on the left or on the right depending on handle_left, using two if blocks with opposite conditions. The handle div has a grab cursor, touch-action none, role button and aria-grabbed false.

The content is chosen by if let Some(lambda): when a lambda exists, lambda.apply(item, index) gives a spec that the registry renders, and otherwise the row shows the item JSON as text. That keeps an unconfigured list visible and debuggable.

```mermaid
sequenceDiagram
participant R as render
participant L as lambda
participant G as registry
R->>L: apply item and index
L-->>R: spec
R->>G: render_spec
```

## How the crate uses it
Lines: 89-89
The registry maps sortable-list to this renderer. The render_item_lambda function and its apply method are defined in orbital_core, not in this file.
