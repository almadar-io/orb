## What this file is for
Lines: 1-24
This file renders the error-state pattern for the Dioxus renderer: a centered block with an alert icon, a title, a message and an optional retry button. The header comment says it matches the web ErrorState. ErrorStateRenderer is a unit struct that implements DioxusPatternRenderer, and pattern_name returns error-state.

The imports bring in cn and merge_class_name for classes, pattern_spec under the short name pattern, EventSink, and Value and ValueMap from orbital_core.

## Building the specs
Lines: 25-71
The title comes from the props or from a translated default, and the message comes from message, then description, then a translated default, using get_string, or_else and unwrap_or_else. Option fallbacks read like a priority list.

The icon, title and message are plain Value specs built with pattern, so this renderer stays data-driven and leaves drawing to other renderers. The retry button exists when retryEvent or onRetry names a non-empty event. Its payload is an empty object, and it uses the secondary variant.

```mermaid
flowchart LR
A[props] --> B[icon spec]
A --> C[title spec]
A --> D[message spec]
A --> E[retry spec]
```

## The retry relay
Lines: 72-94
When both retryEvent and onRetry are declared, the second one is also sent. The code takes onRetry as the second event only when retryEvent exists, using an if expression that returns an Option. It then zips the sink with the second event, which gives Some only when both exist, and builds a relay with Callback::new and a move closure.

The closure calls the sink twice: first with the original event and payload and then with the second event and an empty object. view.for_source makes a new view whose events go to the relay. The closure owns a clone of the second event, because a move closure takes ownership of what it uses.

```mermaid
sequenceDiagram
participant B as Retry button
participant R as relay
participant S as sink
B->>R: retry event
R->>S: retry event
R->>S: second event
```

## Output and use
Lines: 95-110
The output is rsx with a contents wrapper carrying shared root attributes, and a centered column with a rounded icon box, the title, the message and the retry button. The retry button is rendered with the relay view when one exists and with the plain view otherwise, through unwrap_or.

The registry module registers this renderer under error-state. The document viewer and other patterns render an error-state spec by name, rather than building their own error layout.
