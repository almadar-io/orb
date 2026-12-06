## What this file is for
Lines: 1-43
This file renders the likert-scale pattern for the Dioxus renderer: a row of choices from strongly disagree to strongly agree, shown as radios or as joined buttons. The header comment says it mirrors LikertScale.tsx on the web. LikertScaleRenderer is a unit struct with an associated constant NAME.

DEFAULT_OPTIONS is a const array of five pairs of a number and a label, a fixed-size array whose length is part of its type. same compares two values: if both are numbers it compares them as numbers, otherwise it compares them as strings. A match on a tuple with an if guard inside matches! handles the string case. display turns a value into text, using the string itself or format_value.

## Reading props
Lines: 45-101
render reads the options from the props, as pairs of a value and a label, or falls back to the defaults. The current value is kept only if it is not null. The size picks three sets of class strings through matches that return tuples or single strings. The question, an aria label with fallbacks, and the class come next. The class dims the whole control when disabled.

```mermaid
flowchart LR
A[options prop] --> C[options list]
B[DEFAULT_OPTIONS] --> C
C --> D[radios or buttons]
```

## The relay
Lines: 102-129
The change event name comes from changeEvent. The code keeps a copy of the option values in the relay, so an index can be turned back into a value. The relay is an EventSink made with Callback::new and a move closure. It ignores the call when disabled, reads an index from the payload with let-else, converts it with usize::try_from, which fails for a negative number, and looks the value up in the list. If all of that succeeds it sends the change event with the chosen value.

Every let-else returns early on failure, so a bad payload does nothing and never panics. A new view is made with for_source, so the buttons talk to the relay. The attributes from shared_root_attrs drop role and aria-label, because the component sets its own.

```mermaid
sequenceDiagram
participant U as User
participant B as option
participant R as relay
participant S as sink
U->>B: click
B->>R: index payload
R->>S: change event with value
```

## The two layouts
Lines: 130-189
The root div has the radiogroup role. With the buttons variant, each option is a button spec with the radio role, a LIKERT_SELECT action and an index payload, joined into one bar with dividers, and the selected one is highlighted. Otherwise each option is a column with a radio spec and a label spec. The column has an onclick closure that calls the relay directly, with the index.

The loops build specs inside a block in rsx and render them through the registry. The registry module registers this renderer under likert-scale, and survey patterns such as matrix-question use the same options idea.
