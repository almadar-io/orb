## What this file is for
Lines: 1-36
This file draws a group of filters on iOS: select boxes, text inputs, date inputs, number ranges and pill rows, laid out as a toolbar, a vertical panel or a popover. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. FilterGroupMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure, the theme and the horizontal size class. It keeps a State dictionary of the selected value for each field and a flag for whether the panel is open.

Computed properties read the filters, the variant and the look. The body has three branches. For an inline column header look it draws nothing. For a popover trigger look, or a default toolbar on a compact width, such as a phone, it draws a Filters button that toggles the panel, a count badge and a vertical list of controls when open. Otherwise it draws the controls directly.

```mermaid
flowchart LR
A[look] -->|inline header| B[nothing]
A -->|popover or compact| C[button and panel]
A -->|other| D[controls inline]
```

## Controls
Lines: 38-98
The controls method is a ViewBuilder with three layouts. Vertical draws a heading, each filter as a labelled field and a Clear all button. The pills variant draws a flow layout with a filter icon, one pills row per filter and a Clear button. The default draws a flow layout with a heading, the fields and then either removable badges for each selected value in the compact variant or an active count badge, and a Clear all button. The badges use the dictionary's keys sorted, so their order is stable. The clear button sends its event through clearAll.

kind normalizes the filter type: date-range and number-range become daterange and numberrange, and other values pass through.

## Fields
Lines: 100-200
pills draws a row of segments, one for All and one per option, each a ButtonRenderer that is primary when active. field is a ViewBuilder with a switch on the kind: a date input, a pair of date inputs for a range, two RangeSliderRenderer controls for a number range, a text InputRenderer with a clear event and, by default, a SelectRenderer with an all option followed by the options. Each control reads its value from the selected dictionary and calls choose when it changes. The closures tell events apart by the event name they receive, such as filter-clear. All of these are other renderers built from nodes, so the molecule holds only the filter logic.

## Choosing, clearing and the entry point
Lines: 202-227
choose treats nil, empty and the string all as cleared, removes the field from the selected dictionary or stores the value, and builds a payload with the entity, field, value and query. It sends the configured event when it is set and is not the default FILTER, and then always sends FILTER. clearAll empties the dictionary and sends the configured clear event, then always CLEAR_FILTERS. Sending the default events always means a host that listens for FILTER works whatever event name the program used. FilterGroupRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.

```mermaid
sequenceDiagram
participant U as User
participant V as FilterGroup
participant K as onEvent
U->>V: pick a value
V->>V: update selected
V->>K: configured event
V->>K: FILTER with field and value
```
