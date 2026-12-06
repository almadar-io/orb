## What this file is for
Lines: 1-34

This file renders a date range picker on Android: two text inputs for a start and an end date, and a row of preset buttons. It is a molecule renderer in the Compose shell, with props as JSON, a Modifier and an onEvent callback. OptIn marks the experimental FlowRow layout.

DateRangePickerRenderer reads the event name and the initial from and to strings. Each is held in remembered state keyed on its initial value, so a new value from the host replaces the local one. An active preset name is also held. The tokens map holds preset ranges computed from today's date with java.time: the last seven days, the last thirty, the start of the month, the start of the quarter, found by integer arithmetic on the month number, and the start of the year. Each value is a Pair made with the to operator, with dates as ISO strings.

## Presets
Lines: 35-46

The author may declare presets as objects with a value, a label and an optional range. The presets list maps them to value and label pairs and falls back, through ifEmpty, to five default presets. The ranges map is built with associate and holds the declared range of each preset, or null. A preset is then resolved by the elvis operator: its declared range, else the computed token range. If neither exists, the preset is not drawn.

The commit lambda stores the new from and to values and, when an event name is set, sends it with the two dates in an envelope.

```mermaid
flowchart LR
A[declared presets] --> C[range for value]
B[computed tokens] --> C
C --> D[commit]
```

## Layout
Lines: 47-72

A Column holds a Row with two AlmadarLocalInput fields labelled From and To, and a FlowRow of preset buttons. Typing in either input clears the active preset and commits the new pair, keeping the other side. A preset button sets the active name and commits its range. Its variant is primary when active and ghost otherwise. The event is the named event or the local action constant, and the button is local when no event is named. Its payload also carries the range, so the host sees the same dates either way.

```mermaid
sequenceDiagram
User->>Preset button: tap
Preset button->>Picker: active equals value
Picker->>onEvent: event with from and to
```

The pattern registry, defined elsewhere, maps the pattern name to this function.
