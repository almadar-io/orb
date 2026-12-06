## What this file is for
Lines: 1-32
This file renders the filter-group pattern for the Dioxus renderer: a set of filter controls such as selects, date inputs, number ranges and pills that tell a program which rows to show. FilterGroupRenderer is a unit struct.

filter_payload builds the object sent when a control changes. It creates a ValueMap, inserts entity, field and value keys with insert and into, and maps the value all to an empty string, so the program sees an empty value for no filter. An optional query name is added when present. clear_payload builds the smaller object sent when all filters are cleared. Both end with Value::Object, which wraps the map into the runtime value type.

## Emitting events
Lines: 34-74
emit_filter and emit_clear send events through an optional sink. Each can send up to three events: the configured event name, the standard name FILTER or CLEAR_FILTERS, and a callback name. The code avoids sending the same name twice, with comparisons such as name != FILTER and Some(name) != configured.as_ref(). as_ref turns an Option of String into an Option of a reference so it can be compared without moving.

Nested if let blocks keep each send conditional on the declared names existing. The payload is cloned for all sends except the last, which moves it.

```mermaid
flowchart LR
A[control change] --> B[emit_filter]
B --> C[configured event]
B --> D[FILTER]
B --> E[callback event]
```

## Control specs and values
Lines: 76-138
control_spec builds the spec for one filter. A match on the filter kind picks the pattern: date and text use an input, number ranges use a range-slider, and anything else uses a select. For a select it builds an options list with an all choice first, using a translated label from the i18n module, followed by one row for each string option. Range sliders copy min, max and step from the filter definition. Every control sends the private event FILTER_CONTROL.

control_value reads the value from a payload and turns a string, an integer or a float into a String. A match with variants of Value handles each case, and the final arm returns an empty string.

## Adapters for controls and pills
Lines: 140-203
render_control wraps a control spec in an adapter. The adapter is an EventSink made with Callback::new and a move closure. It ignores the private event name, builds a filter payload from the captured entity, field and query, and calls emit_filter. The closure owns these values, so the function copies the strings first. view.for_source makes a view that sends events to the adapter, and the registry renders the spec with it.

render_pill does the same for a filter-pill, with a fixed value in place of the payload. FilterPopover is a component declared with the component attribute macro. It keeps an open flag in a signal made with use_signal, and shows a button that toggles a panel holding the controls.

```mermaid
sequenceDiagram
participant C as control
participant A as adapter
participant S as sink
C->>A: FILTER_CONTROL
A->>S: FILTER with payload
```

## The render method
Lines: 205-325
render reads the entity, query, event names, loading flag, variant, look and filters. It decides whether to show a popover when the look asks for it, or when the toolbar look is used on a narrow viewport, using is_some_and on the optional viewport width. Class strings come from matches on look and variant.

The controls are built in one rsx block. For each filter it reads the field, label, kind and options and builds specs for default, date range and number range controls. An if chain renders pills, a date range with two controls, a number range or a single control. A clear button appears when a clear event is declared. The result goes into a popover or directly into a div.

## Test and use
Lines: 327-343
One test checks that a filter payload uses an empty string for all and carries the declared query. The registry module registers FilterGroupRenderer under filter-group. Programs listen for the FILTER event, or for the event they configured, and read entity, field and value from its payload.
