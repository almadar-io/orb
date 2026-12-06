## What this file is for
Lines: 1-41

This file renders a group of filters on Android: toggles, text boxes, date and number ranges, and option buttons, with a clear button. It is a molecule renderer in the Compose shell, with props as JSON, a Modifier and an onEvent callback. OptIn marks the experimental FlowRow layout.

FilterGroupRenderer reads the entity name, a query, the event names for choosing and clearing, a variant and the filters as JSON objects. The selected values are held in remembered state as a Map from field name to value, which is immutable; a new map is made on each change.

The choose lambda takes a field and a value. An empty value removes the field with the minus operator and a value adds it with plus and the to operator. It then sends events: when a custom event name differs from the default FILTER, it sends that event, and in every case it also sends FILTER, with a payload holding the entity, field, value and query. The clear lambda empties the map and sends the custom clear event, if any, and CLEAR_FILTERS. Always sending the default names lets a generic listener work, and the custom names let an author hook in as well.

```mermaid
sequenceDiagram
User->>Control: choose value
Control->>FilterGroup: choose field value
FilterGroup->>onEvent: custom event if named
FilterGroup->>onEvent: FILTER with payload
```

## One control per filter
Lines: 42-91

control is a composable lambda taking a filter object. It reads the field, label, kind and string options. A when on the kind picks the control: a toggle or checkbox, a text or date input, a range with two inputs whose names add _from and _to, or _min and _max for numbers, and the default, a label with an All button and one button per option. The selected button uses the primary variant. clearButton is another composable lambda, drawn only when something is selected.

## The layout
Lines: 92-116

Unless the look is inline-column-header, which means the controls are drawn elsewhere, the group is laid out by variant. A vertical variant is a Column with an optional filter icon heading. Other variants are a FlowRow with tighter spacing when compact. Both draw each control and then the clear button.

```mermaid
flowchart LR
A[filters] --> B[control lambda]
B --> C[toggle]
B --> D[input]
B --> E[range]
B --> F[option buttons]
```

The pattern registry, defined elsewhere, maps the pattern name to this function.
