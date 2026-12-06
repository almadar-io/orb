## What this file is for
Lines: 1-22
This file is the Dioxus renderer for the game-menu pattern, a title screen with a logo, a title, a subtitle and a list of options. It lives in the game molecules folder of the Dioxus renderer in the Rust shell. Each option is drawn with the choice-button renderer from the atoms folder.

The imports bring in merge_class_name, shared_root_attrs, the registry, the renderer trait, view and EventSink, the Dioxus prelude, helpers and Value and ValueMap. GameMenuRenderer is a unit struct with the pattern name game-menu.

```mermaid
flowchart LR
A[GameMenuRenderer] --> B[choice-button specs]
A --> C[logo atlas-image]
B --> D[registry]
```

## Reading props
Lines: 23-49
The render method reads the title, an optional subtitle and the options. When options is empty it falls back to menuItems, by reassigning a mutable variable. A background value becomes an inline style through as_deref, map and unwrap_or_default. A logo asset becomes an atlas-image spec of size 96 rendered through the registry. The class, the root attributes, the onSelect event name, the sink and the navigation sink are read once, before the loop.

## Building the options
Lines: 50-109
The rsx draws a card with the logo, a heading, an optional subtitle and the options. A for loop goes over the options with enumerate. For each one it reads label, disabled flag, sub-label, event and navigation path. It clones the shared onSelect event name and the option value, because the relay closure must own its data.

The relay is a Callback built with move. It reacts only to the private event __game_menu_select. With a sink it sends the option's own event with a payload holding the option, and the onSelect event with the same payload. If a navigation sink and a path exist, it navigates. Two events and a route can come from one click, so a program can choose how to hear it.

The view is rebound to the relay with for_source, and a choice-button spec is rendered with the label, a one-based index, the disabled flag and onClick set to the private event name. A sub-label span follows when it exists. Each option is a div with a key made from its index.

```mermaid
sequenceDiagram
participant U as User
participant C as choice-button
participant R as relay
participant S as sink
U->>C: click
C->>R: __game_menu_select
R->>S: option event with option
R->>S: onSelect event with option
```

## Crate use
Lines: 110-112
The game registry registers this renderer by its name. The atlas-image and choice-button patterns it relies on are defined elsewhere in the crate. The same relay idea, a private event turned into program events by a callback and for_source, also appears in the control grid.
