## What this file is for
Lines: 1-27
This file is the Dioxus renderer for the control-grid pattern, an on-screen set of touch buttons, either a direction pad or a group of action buttons. It lives in the game molecules folder of the Dioxus renderer in the Rust shell. It builds a control-button spec for each cell and relays presses to the program's events.

The imports bring in merge_class_name, shared_root_attrs, the registry, the renderer trait, view and EventSink, the Dioxus prelude, helpers and Value and ValueMap. ControlGridRenderer is a unit struct. The helper event_payload builds an object with a key holding the id and a pressed flag.

Control is a struct with a lifetime parameter named a. It holds an id, a label, an optional icon and asset, a variant, a direction flag, a size and a disabled flag. The size field is a borrowed string slice, so the struct cannot outlive the string it points to. The lifetime parameter is how Rust states that.

```mermaid
flowchart LR
A[ControlGridRenderer] --> B[render_control]
B --> C[control-button spec]
B --> D[relay callback]
```

## render_control and the relay
Lines: 29-103
render_control builds a ValueMap spec with the type control-button, the label, size, variant and disabled flag. The press and release events are set to two private names, and an optional icon and asset are added. The program-facing event names are read from props: actionEvent, onAction, directionEvent, onDirection and two maps of semantic direction events.

A relay is a Callback built with move. It hears only the two private events and turns them into the program's events. The match returns early for any other name. With a sink present it sends the action event and the onAction event with an id and pressed payload. For a direction cell it also looks up a semantic event name in the map for pressing or for release, by the direction id, and sends that with Null, then sends the direction events with a direction payload. The view is rebound to this relay with for_source, so the button's events reach the relay first. The registry then renders the spec.

```mermaid
sequenceDiagram
participant B as control-button
participant R as relay
participant S as sink
B->>R: __grid_press
R->>S: action event pressed true
R->>S: direction event pressed true
B->>R: __grid_release
R->>S: events pressed false
```

## Visibility and action buttons
Lines: 105-159
The renderer returns an empty element when visibility is auto and the build target is not Android or iOS. cfg! with any is evaluated at compile time and gives a bool, so desktop builds hide touch controls unless asked to show them.

For the kind actions, the buttons array is laid out as a row, a column or a diamond, chosen by a match on the layout. For a four-button diamond, a match on a tuple of layout, count and index places each button in a grid cell. Each button is rendered through render_control with direction false, inside a div with a key made from its id.

## The direction pad
Lines: 161-205
For the default kind, a fixed array of nine direction and glyph pairs describes a three by three grid, with an empty centre. Cells are skipped and shown as empty spans when they are diagonals and diagonals are off, or when a semantic event map exists and has no entry for that direction. Otherwise the cell is a control with the arrow glyph as its icon, an optional direction asset, and direction true. The for loop iterates the array by value, because arrays of Copy tuples can be iterated that way. The game registry registers this renderer by its name, and it uses the control-button renderer from the atoms folder.
