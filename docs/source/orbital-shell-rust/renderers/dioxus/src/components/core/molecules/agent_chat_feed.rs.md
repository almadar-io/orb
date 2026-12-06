## What this file is for
Lines: 1-33
This file renders the agent-chat-feed pattern, a chat-style view of an agent run. The header notes that text is the English catalog and that times are read in UTC because the host has no local zone. It sits in the core molecules folder of the Dioxus renderer crate and imports the helpers from agent_activity_row, defined elsewhere.

ChatTurn holds an optional request, the steps, the replies and a start time in milliseconds. is_reply treats non-user messages and errors as replies. timestamp reads the timestamp number as i64.

## Grouping into turns
Lines: 34-63
group_turns walks the activities and starts a new turn at each user message, or at the first activity. Each turn gets its request through bool::then, and its steps or replies are filled depending on the kind. Later activities are pushed to the last turn through last_mut. The result is a Vec of turns, each with the user request and what the agent did and said.

```mermaid
flowchart LR
A[activities] --> B[group turns]
B --> C[request]
B --> D[steps]
B --> E[replies]
```

## Dates and clocks without a library
Lines: 64-137
civil_from_days converts a count of days since the Unix epoch into a year, month and day, using integer arithmetic only. div_euclid and rem_euclid give floor division and a non-negative remainder, which matter for negative numbers. day_number divides milliseconds by one day. day_label returns today or yesterday from the translation catalog, and otherwise a month name looked up in a fixed array of twelve names by index. clock_label turns milliseconds into a twelve-hour time with an AM or PM suffix and zero padded format specs.

now_ms reads web_time::SystemTime, a clock type that works on native and wasm builds, and converts the elapsed duration to milliseconds with map and unwrap_or(0). time_el draws the time as a muted caption aligned to either end.

## Steps and the TurnSteps component
Lines: 138-221
step_rows renders the rows of a turn in a column using activity_row_facts and activity_row. TurnStepsProps derives Props, Clone and PartialEq and holds a Signal of bool, counts, strings, an owned view, the registry and two prebuilt Elements. Passing prebuilt Elements as props is a way to hand a component finished markup.

TurnSteps owns an open signal. It builds a ghost toggle button spec and renders it with render_with_local_sink, defined elsewhere, which handles the button's action locally with a closure instead of sending it to the runtime. The closure returns a bool telling whether it consumed the event. When open, the body is shown with an optional switch from dioxus_primitives that toggles showing raw LLM output through the shared show_raw signal.

```mermaid
stateDiagram-v2
[*] --> Closed
Closed --> Open : toggle click
Open --> Closed : toggle click
```

## The ChatFeed component
Lines: 222-337
ChatFeedProps holds the props, an owned view and a registry. ChatFeed reads the activities and, when empty and not working, returns an empty-state pattern early. Otherwise it groups the turns, and loops over them with enumerate. A turn starts a new day when its day number differs from the previous turn, which draws a separator with a day label.

For each turn the steps are filtered to hide llm_response rows unless raw mode is on. The live turn, the last one while working and without replies, shows its steps inline. Others show a Worked through N steps toggle through TurnSteps. The request is drawn with its time, then the steps, then each reply with a time and a copy button for message replies. A thinking row shows while working. The scroller has role log and aria-live polite for screen readers.

## Registration
Lines: 338-357
AgentChatFeedRenderer has a NAME constant and a DioxusPatternRenderer impl whose render mounts ChatFeed with cloned props, an owned view and a registry clone. The registry, defined elsewhere, selects it for agent-chat-feed specs.

```mermaid
sequenceDiagram
participant R as Renderer
participant C as ChatFeed
participant T as TurnSteps
R->>C: mount with props
C->>C: group turns
C->>T: steps and raw switch
```
