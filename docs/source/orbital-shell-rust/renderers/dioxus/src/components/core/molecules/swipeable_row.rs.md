## What this file is for
Lines: 1-13
This file renders the swipeable-row pattern, a row that shows action buttons behind it on the left and right. In this Dioxus version the file draws the buttons and the content at rest, but has no touch handlers, so the swipe itself is not carried here. BOX is a class constant and SwipeableRowRenderer is a unit struct. The imports include row_action_is_shown, a function from orbital_core that decides if an action is visible for a row.

## Action buttons
Lines: 14-47
action_button takes an action Value and an optional row, and returns Option<Value>. The question mark on get_string returns None when the action has no event. It builds a payload ValueMap by copying the eventPayload entries with a for loop, then inserts the row itself under the key row. The if let Some(Value::Object(fields)) pattern both checks the variant and binds the inner map in one step. The button spec has a label, variant, size, the action and the payload, and an icon if given.

shown_actions reads an array from the props and keeps the actions that row_action_is_shown accepts, using into_iter, filter and collect. The visibility rule lives in orbital_core and is not repeated here.

```mermaid
flowchart LR
A[leftActions] --> C[shown_actions]
B[rightActions] --> C
C --> D[action_button]
D --> E[registry]
```

## The render method
Lines: 48-77
render reads the threshold, which defaults to 80 and sets the width of each button area. The row data comes from itemData, cloned into an owned Value, with an empty object if it is missing. The root and content classes are built with cn. sides is an array of two tuples, each holding a position class and the visible actions for that side.

## The tree
Lines: 78-101
The rsx loops over the sides array. For each non empty side it draws an absolutely positioned div of the threshold width and, for each action, calls action_button inside an if let so actions with no event are skipped. The content div sits above and holds the child patterns, drawn with view.render_child, and its style has a transform and a transition so a future gesture could move it.

```mermaid
sequenceDiagram
participant R as render
participant A as action_button
participant G as registry
R->>A: action and row
A-->>R: button spec
R->>G: render_spec
```

## How the crate uses it
Lines: 101-101
The registry maps swipeable-row to this renderer. The button renderer it composes and the helpers it calls are defined in other files and in orbital_core.
