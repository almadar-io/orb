## What this file is for
Lines: 1-25
This file renders the activity-rail pattern, a vertical strip of buttons for switching between activities. It follows the web ActivityRail and sits in the core molecules folder of the Dioxus renderer crate. Its imports include DockCommand and EventSink from the renderer module, and a constant PICK_EVENT, an internal event name used when the caller gives no onChange.

ActivityRailRenderer is a unit struct. Its pattern_name returns the literal activity-rail, and render starts by reading props: items, the active id, an optional onChange name, a testId and a footer value.

## Dock context and compact mode
Lines: 26-37
The view carries an optional dock context. The code clones it and computes compact with is_some_and, an Option method that returns false for None and applies a closure for Some. In compact mode the rail is shown inside a narrow dock menu, and clicks should also tell the dock what to do.

## Building one entry per item
Lines: 38-87
An iterator map turns each item into a pair of a button spec and a DioxusView. The item's id, label and icon are read. The button is a primary variant when its id equals the active id.

For each item a relay callback is created with Callback::new. A Callback is a clonable function handle that Dioxus can pass around. The closure takes an event name and a payload. It forwards the event to the real sink only when onChange exists, and if the dock is compact it also sends a DockCommand, ShowPanel when the item opens a panel or CloseMenu otherwise. The move keyword transfers the cloned values into the closure.

The spec fields are collected in a Vec of key and value pairs. In compact mode the spec is a full-width button with a left icon, otherwise a small icon-button. The pair is completed with view.for_source, which makes a child view whose sink is the relay, so button clicks pass through it.

```mermaid
flowchart LR
A[item] --> B[spec]
A --> C[relay callback]
C --> D[forward event]
C --> E[dock command]
B --> F[entry pair]
C --> F
```

## Layout and rendering
Lines: 88-132
Class strings come from cn and merge_class_name. Compact mode uses a padded full-width column. Wide mode uses a narrow fixed-width bar with the items on top and the footer below.

The rsx block uses a div with the class contents, which adds no box of its own, then branches on compact. Each branch loops over the entries and renders each spec with registry.render_spec and its own view. An optional footer value is rendered with view.render_node.

```mermaid
sequenceDiagram
participant U as User
participant B as Button
participant R as Relay
participant D as Dock
U->>B: click
B->>R: event and payload
R->>D: ShowPanel or CloseMenu
```

The registry, defined elsewhere, registers this renderer by name, and the dock context is provided by the host layout.
