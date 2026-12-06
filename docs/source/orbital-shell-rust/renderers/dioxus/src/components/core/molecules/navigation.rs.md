## What this file is for
Lines: 1-11
This file renders the shared navigation pattern, a row or column of buttons with optional badges. NavigationRenderer is a unit struct. It imports shared_root_attrs, which copies common attributes from the props onto the root element, and ValueMap, the object type used for specs.

## Building a button spec
Lines: 12-43
button_spec takes a borrowed item Value and returns a new Value. It makes a ValueMap and inserts keys: type button, the label, a variant that is primary when isActive is true and ghost otherwise, size sm, disabled, and className relative. Optional icon and href are added with if let, and the href goes through filter to drop empty strings. An active item also gets aria-current page, which tells assistive tech which link is current. The function ends with Value::Object(fields.into()), using the Into trait to convert the map.

```mermaid
flowchart LR
A[item] --> B[button_spec]
A --> C[badge_spec]
B --> D[render_spec]
C --> D
```

## The badge spec
Lines: 44-57
badge_spec returns Option<Value>. It uses the question mark operator on Options: item.as_object()? returns None from the function if the item is not an object, and the same for get badge. This is how Rust chains optional steps without nesting. When a badge exists the function builds a danger badge placed at the top right corner with absolute positioning.

## The render method
Lines: 58-93
The impl of DioxusPatternRenderer gives the pattern name navigation. render reads the items array and the orientation, and picks flex column classes for vertical and a flex row otherwise. merge_class_name adds a caller supplied class.

The rsx emits a nav element with shared root attributes spread in. For each item it builds the button and badge specs, reads the id, and wraps both in a relatively positioned span keyed by id. The braces around the inner block let the code use let statements inside the rsx loop. The registry draws both specs, so this file never writes button markup itself.

```mermaid
sequenceDiagram
participant N as NavigationRenderer
participant R as registry
N->>R: render_spec button
N->>R: render_spec badge
R-->>N: Element
```

## How the crate uses it
Lines: 93-93
The registry registers this renderer by name, and the button and badge renderers it relies on are separate files. The helper functions come from orbital_core client helpers.
