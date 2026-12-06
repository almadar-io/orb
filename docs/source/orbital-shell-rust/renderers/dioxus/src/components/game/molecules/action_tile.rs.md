## What this file is for
Lines: 1-21
This file is the Dioxus renderer for the action-tile pattern, a small draggable tile that shows an action's icon and name. It lives in the game molecules folder of the Dioxus renderer in the Rust shell. The action palette creates one tile per action.

The imports bring in merge_class_name, shared_root_attrs, the registry, the renderer trait and view, the Dioxus prelude, a few helpers and Value and ValueMap. ActionTileRenderer is a unit struct with the pattern name action-tile.

```mermaid
flowchart LR
A[action] --> B[colours]
A --> C[icon]
B --> D[tile div]
C --> D
```

## Colours, sizes and icon
Lines: 22-72
The action object is read from props, with Null as the fallback. Its name and category are read. A match on the size prop picks the padding. The category colour entry is found by chaining as_object, get and and_then through the categoryColors map, indexed by the category. When the tile is disabled, both the background and the border colour are dropped, so the neutral defaults apply and the opacity falls to 0.4. as_deref turns an Option of String into an Option of str so unwrap_or can supply a CSS variable.

The style is built with format. The icon is an atlas-image spec when the action has an iconUrl, rendered through the registry with a size of 32, and otherwise a span with an emoji from iconEmoji, with a default star.

## Drag and drop
Lines: 73-106
The rsx draws a div that is draggable unless disabled and has aria-disabled. The ondragstart closure runs when a drag begins. A disabled tile cancels the drag with prevent_default. Otherwise it serializes the action Value to JSON with serde_json. A match on the Result logs the error with tracing and cancels the drag when serializing fails, so a failure is never hidden.

It then takes the data transfer object of the event and stores the JSON under the custom type application/x-almadar-slot-item, again logging and cancelling on error. Finally it sets the allowed effect to copy, so dropping duplicates the item instead of moving it. The move keyword gives the closure ownership of the action and the disabled flag. The drop target that reads this custom type is defined elsewhere.

The tile shows the icon and a span with the action name. The game registry registers this renderer by its name.

```mermaid
sequenceDiagram
participant U as User
participant T as tile
participant D as data transfer
U->>T: drag start
T->>D: set application x-almadar-slot-item
T->>D: effect allowed copy
```
