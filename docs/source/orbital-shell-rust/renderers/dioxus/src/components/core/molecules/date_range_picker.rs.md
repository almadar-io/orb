## What this file is for
Lines: 1-31
This file renders the date-range-picker pattern for the Dioxus renderer of the Rust shell. A date range picker has a from field, a to field and a row of preset buttons such as Last 7 days. DateRangePickerRenderer is a unit struct registered under that pattern name, and a function component does the real work.

The imports bring in helpers from the renderer module and from orbital_core, where Value is defined. It also imports SystemTime and UNIX_EPOCH from web_time, a crate that offers the standard clock API on the web as well as native targets. Three constants name private events: FROM, TO and a PRESET prefix. DEFAULT_PRESETS is a fixed-size array of string pairs, a const array whose length is part of its type.

DateRangePickerProps derives Props, Clone and PartialEq, which Dioxus needs to compare props between renders. It carries the props Value, an OwnedDioxusView and a registry clone.

## Calendar arithmetic and presets
Lines: 33-121
days_from_civil turns a year, month and day into days since the Unix epoch, and civil_from_days does the reverse. Both use integer math and div_euclid, which rounds toward negative infinity so dates before 1970 still work. iso formats the result with the width specifiers in format, zero padding the parts.

token_range maps a token such as 7d, month, quarter or ytd to a pair of ISO date strings, ending today. It returns Option, and the question mark after ok on the clock read returns None if the system time is before the epoch. A match on the token ends with a return None arm, so an unknown token yields no range.

Preset is a private struct with a label, a value and an optional fixed range. Its method resolve returns the fixed range if it has one, or else computes it from the token with or_else, which runs its closure only when the Option is None. The function presets reads declared presets from the props or falls back to DEFAULT_PRESETS, and then filters out any preset that has neither a fixed range nor a known token.

```mermaid
flowchart LR
A[DEFAULT_PRESETS] --> B[presets]
C[declared presets] --> B
B --> D[Preset]
D --> E[token_range]
E --> F[civil_from_days]
```

## The DateRangePicker component
Lines: 123-173
DateRangePicker is a function component. It makes three signals with use_signal, a Dioxus hook for local state: the from date, the to date and the active preset. A signal is read by calling it, written with set, and peek reads it without subscribing the component to changes.

The relay is an EventSink made with Callback::new and a move closure. It receives an event name and payload. For FROM and TO it updates the signal, clears the active preset and emits the outer event with an object holding both dates. For a name that starts with the PRESET prefix, strip_prefix and parse recover the index. Let-else statements return early when the preset or its range is missing.

The inner closure emit captures the outer sink and event by reference. If the program declared an event name, emit calls the sink with a from and to payload; otherwise it does nothing.

## Building the spec tree
Lines: 175-266
The closure field builds a vstack spec holding a caption and a date input. The input's onChange names one of the private events. Specs are plain Value trees made by pattern_spec, so this renderer composes the existing hstack, vstack, typography, input and button patterns instead of writing HTML.

The children vector starts with an hstack of the two fields, and when presets exist, adds an hstack of buttons. The active preset's button gets the primary variant and the others ghost. A root vstack spec takes the class name and the pass-through DOM props from dom_passthrough.

At the end the code makes an inner view with for_source, so child events reach the relay, and asks the registry to render the root spec.

```mermaid
sequenceDiagram
participant U as User
participant I as Input
participant R as relay
participant S as sink
U->>I: pick date
I->>R: __date_range_from
R->>S: event with from and to
```

## The trait implementation and use
Lines: 268-282
DateRangePickerRenderer implements DioxusPatternRenderer. pattern_name returns date-range-picker, and render wraps the component in rsx, cloning props, view and registry into owned values. The trait is defined in the renderer module, and it lets the registry hold many renderers behind one interface.

The registry module registers this struct, and programs reach it through a date-range-picker pattern. Other files, such as the date range selector, solve a related problem with a simpler button row.
