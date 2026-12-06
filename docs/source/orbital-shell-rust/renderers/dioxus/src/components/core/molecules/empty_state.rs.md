## What this file is for
Lines: 1-23
This file renders the empty-state pattern for the Dioxus renderer: the centered block shown when a list or page has nothing to show, with an icon, a title, a description and an optional action button. EmptyStateRenderer is a unit struct, and the pattern_name method returns empty-state. The imports bring in cn and merge_class_name for classes, pattern_spec under the short name pattern, and Value and ValueMap from orbital_core.

The render method has the signature every renderer shares: props, an optional entity, a view and the registry. The entity is unused, so its name starts with an underscore.

## Reading the props
Lines: 24-85
The title comes from title, then message, then a translated default, through filter, or_else and unwrap_or_else. Each step falls back only when the previous is missing or empty. The description is read the same way as an Option.

The destructive flag is true when the destructive prop is set or when the variant is error, and success applies only when it is not destructive. These flags choose a color for the title and the icon. The icon name is mapped through a match that turns the short names check, error and warning into longer icon names and leaves others as they are. The final arm binds the name by value and returns it unchanged.

The icon, title and description become Value specs through pattern, which describes child patterns without drawing them.

```mermaid
flowchart LR
A[props] --> B[destructive flag]
A --> C[success flag]
B --> D[color]
C --> D
D --> E[title spec]
```

## The action button and its relay
Lines: 86-117
The action button needs a label and an event, which come from actionLabel and from actionEvent or onAction. zip joins two Options into one Option of a pair, which is Some only when both exist.

If both actionEvent and onAction are declared, the second event is also sent. The code builds a relay with Callback::new and a move closure that calls the sink twice, once with the first event and once with the second and an empty object. for_source then makes a new view that sends events to the relay. map on an Option keeps all of this lazy, so nothing is built when there is no sink or second event.

## Look classes and output
Lines: 118-155
The look prop picks a class through a match on a string slice: illustrated, text-only and mascot adjust the icon size or hide it with a child selector. cn joins class pieces. merge_class_name adds the className from the props.

The output is rsx with a contents wrapper that carries a data attribute and shared root attributes, and a column holding the optional icon box, the title, the optional description and the optional action. unwrap_or on the relay view falls back to the original view. The registry module registers this renderer, and the data-list and other lists render an empty-state spec by name when they have no rows.

```mermaid
sequenceDiagram
participant B as button
participant R as relay
participant S as sink
B->>R: action event
R->>S: first event
R->>S: second event
```
