## What this file is for
Lines: 1-22
This file is the Dioxus renderer for the choice-button pattern, a button a game uses to show one answer or option, for example in a dialogue. It lives in the game atoms folder of the Dioxus renderer in the Rust shell. It is a leaf renderer: it draws a button element directly and does not build a spec tree.

The imports bring in merge_class_name, shared_root_attrs_with_defaults, the registry, the renderer trait and view, the Dioxus prelude, a few helpers including icon_name_to_glyph, and Value. ChoiceButtonRenderer is a unit struct. Its trait impl gives the pattern name choice-button, and render takes the props, an optional entity, the view and the registry.

```mermaid
flowchart LR
A[ChoiceButtonRenderer] --> B[merge_class_name]
A --> C[atlas-image spec]
A --> D[button element]
```

## Reading props
Lines: 23-56
The class starts from two base class names merged with the props class. The text, an optional numeric index and an optional assetUrl are read. When an asset exists, the code builds an atlas-image spec in a ValueMap with a size of sixteen and renders it through the registry, passing the entity along. An icon name becomes a glyph with icon_name_to_glyph. Disabled and selected flags are read, and a selected button gets an extra modifier class through format.

The action event, an onClick event and a payload are read. The payload defaults to an empty object built with Value::object. The sink is copied out of the view. shared_root_attrs_with_defaults builds the extra attributes and supplies a default aria-pressed that mirrors the selected flag, so a prop can still override it.

## Click handling and markup
Lines: 57-87
The rsx builds a button with the class, the disabled flag and an onclick closure. The closure returns early when disabled. Otherwise, with a sink present, it sends the action event with the payload, and then the onClick event with an empty payload. The closure uses move, so it owns the cloned strings and the payload. Two optional events can fire from one click, which lets a program listen to either name.

The children are an optional index span, either the asset content or the icon glyph, and the text span. if let and else if let work inside rsx like normal Rust. The spread of root_attrs after the explicit attributes adds the passthrough attributes. The crate's registry in register.rs for the game set registers this renderer by its name.

```mermaid
sequenceDiagram
participant U as User
participant B as button
participant S as sink
U->>B: click
B->>S: action event with payload
B->>S: onClick event with empty payload
```
