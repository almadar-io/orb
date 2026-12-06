## What this file is for
Lines: 1-50
This file draws a date range picker on iOS: preset buttons such as Last 7 days and two date fields. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. DateRangePickerMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure and the theme. Its State holds from, to and the active preset value. The init seeds from and to from the props through the underscore wrapper names.

A static dayFormat is a DateFormatter built once by an immediately called closure, with a POSIX locale and a year-month-day format, so the strings do not depend on the user's region. The static tokenRange method turns a token such as 7d, 30d, month, quarter or ytd into a pair of day strings ending today. It uses Calendar date components, and for a quarter it computes the first month with integer division. A switch handles each token and returns nil by default. The result is an optional labelled tuple.

```mermaid
flowchart LR
A[token] --> B[tokenRange]
B --> C[from and to strings]
```

## Presets and events
Lines: 52-75
The presets property takes the presets from the props or a default list of five, and uses compactMap to build tuples of a value, a label and a range. An explicit range in the item overrides the token. Items with no range are dropped by returning nil. emit sends the configured event with the from and to strings in the payload when an event name is set.

## The body and date fields
Lines: 77-131
The body draws a wrapping row of preset buttons. Each is a ButtonRenderer child, primary when its value equals the active preset and secondary otherwise. Its closure sets from, to and active and emits the range. Below, an HStack holds two date fields. Each is built by dateField, which wraps an InputRenderer of the date type, takes the typed value from the event envelope and passes it to a commit closure. The closure sets the field, clears the active preset, because a typed date is no longer a preset, and emits the new range. The id modifier uses the name and the value, so the input is rebuilt when the value changes from a preset.

```mermaid
stateDiagram-v2
[*] --> NoPreset
NoPreset --> PresetActive : press preset
PresetActive --> NoPreset : edit a date
PresetActive --> PresetActive : press another preset
```

## The renderer entry point
Lines: 133-140
DateRangePickerRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.
