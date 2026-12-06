## What this file is for
Lines: 1-135
This file is the Dioxus renderer for the subagent-trace-panel pattern. The panel shows what a coordinator agent and its subagents did: messages, tool calls, tool results, file operations and plans. It sits among the organisms of the Dioxus renderer in the Rust shell. Most of the file is builder functions that return pattern specs, and one component at the end that picks a layout.

Constants name a border class and two internal events, one for selecting a timeline row and one for closing the detail modal. SubagentTracePanelRenderer is a unit struct with an associated NAME. PanelProps derives Props, Clone and PartialEq.

A family of tiny builders wraps pattern_spec to keep the later code short. s makes a string Value. tx, tx_span and tx_with build typography specs, with optional colour, weight and class, and the last one takes child specs. stack, hs and vs build horizontal and vertical stacks. bx and bx_style build layout boxes, and bx_style turns a list of key and value pairs into a style object. icon, badge and ghost_icon_button build small controls. Each pushes optional fields onto a vector only when a value is given, which is how the file avoids empty attributes.

```mermaid
flowchart LR
A[tx and tx_span] --> E[pattern_spec]
B[hs and vs] --> E
C[bx and bx_style] --> E
D[icon and badge] --> E
```

## Formatting helpers and activity conversion
Lines: 137-324
two pads a number to two digits using the format width syntax. hhmmss turns a millisecond timestamp into a clock string, using rem_euclid so that negative values still wrap into a day. json_text serializes a Value with serde_json and logs the error through tracing, then returns an empty string. map_err followed by unwrap_or_default turns a failure into a logged empty result, so the render does not fail. pretty_json parses text and returns it pretty-printed, with the question mark operator for the failure case.

summarize_args lists up to three argument names with an ellipsis. status_icon, activity_type_label and file_operation_label are matches from internal names to display names, each with a final arm that binds the unknown value and passes it through.

activity_item builds a uniform activity object from a kind, fields and a timestamp. coordinator_to_items maps raw coordinator activities into those items with filter_map, returning None for kinds it does not show. An error becomes a system message, and an LLM response becomes an assistant message. subagent_messages_to_items turns a subagent's messages into tool calls when a tool name exists and system messages otherwise.

## Inline rows and subagent cards
Lines: 326-555
inline_row builds one row of the activity stream. It computes a time element and then matches on the kind: tool_call shows a terminal icon, the tool name and its arguments unless they are empty; tool_result tints the row by success; message picks an icon and tint from the role; error shows a warning icon; and the last arm prints the kind and its JSON. inline_stream maps rows and appends an empty box at the end.

subagent_row shows a status icon, a name, a role badge and the most recent message or the task. orbital_group counts running and complete subagents with filter and count, and shows a header with a label and the rows beneath. rich_card shows a coloured dot that pulses while running, a role badge, an optional duration formatted as milliseconds or seconds, the task and a scrolling message stream, or a waiting note when there are no messages.

```mermaid
flowchart LR
A[subagent messages] --> B[inline_stream]
B --> C[inline_row]
D[subagent] --> E[rich_card]
E --> B
D --> F[subagent_row]
```

## Conversation rows
Lines: 557-702
js_number prints a whole float without a decimal part. role_badge_variant maps a role to a badge variant. code_block and markdown build specs for code and markdown content. tool_call_items builds an accordion with one item per tool call, titled by name and the summary of arguments, with pretty JSON as content. tool_body shows pretty JSON when the text parses and plain text otherwise. short_id takes the first eight characters through chars and take, which is correct for any text because it counts characters and not bytes.

chat_row turns a message into a row. A tool message becomes an accordion item. Other messages show a role badge, hints for reasoning and tool calls, an optional reasoning accordion, the content as markdown and the tool calls. conversation maps all messages with enumerate and appends an empty end box.

## Coordinator card
Lines: 704-839
coordinator_card scans the activities once with a for loop and a match, keeping the last decision, the last plan and every pending question. A match on a string slice taken from a temporary value works because each arm only stores references into the original slice. When nothing was found the function returns None. Otherwise it builds a card with a header, the chosen organism and the one it replaced, the plan's orbitals as badges, and a list of questions with an icon. Each section is added only when its data exists. The function returns Option of Value so the caller can extend its body with it, since an Option can be iterated.

js_string_of is a thin wrapper around the renderer's js_string.

```mermaid
flowchart LR
A[activities] --> B[coordinator_decision]
A --> C[plan_committed]
A --> D[pending_question]
B --> E[coordinator_card]
C --> E
D --> E
```

## The Timeline enum and its helpers
Lines: 841-900
Timeline is an enum with three variants, each holding owned data: Message with a Value and an index, Activity with a Value, and Subagent with a Value. It derives Clone. An enum lets one list hold different kinds of entries, and every function that reads it must match on the variant.

timeline_items builds a Vec of these by extending it with three iterator chains, each cloning the source values and wrapping them in a variant constructor passed as a function. timeline_icon returns a pair of static strings, an icon name and a colour class, chosen by variant and then by role or type with nested ifs and matches. The two constants inside the function keep the colour strings in one place.

## Timeline labels, previews and detail views
Lines: 901-1199
timeline_label, timeline_preview and timeline_time each match on the Timeline variant. The label uses translated text for tool and thinking messages and the activity type label for activities. The preview shows a tool call as name and arguments, a result as name and text, and a subagent as name and task. The time exists only for activities and subagents, and it uses Option so messages show none. In timeline_preview an early return inside a match arm handles the tool case.

detail_head builds a badge and optional time row. detail builds the modal body. A message shows its role, reasoning, content and tool calls, with tool content shown as JSON. An activity gets a layout by kind: tool call with its arguments, tool result with a success badge, message, error, file operation and schema diff. A subagent shows its role, name, task and message stream. Every arm returns a Value spec, so the match has a single type.

```mermaid
flowchart LR
A[Timeline] --> B[timeline_icon]
A --> C[timeline_label]
A --> D[timeline_preview]
A --> E[detail]
A --> F[1 more helper]
```

## The Panel component
Lines: 1201-1346
panel_header builds a header row with an icon, a title and an optional close button. Panel is the component. It keeps a selected signal holding an Option of an index. It reads the mode, which can be tab or overlay, and the open flag, and returns an empty rsx when it is an overlay that is not open. The rich flag is true in tab mode or when the disclosureLevel is at least three. It reads the subagents, the coordinator activities and messages, and the DOM passthrough attributes, and defines a root closure that clones those attributes into the outer box.

In tab mode the panel builds a vertical timeline. Each item becomes a row with a gutter dot and a connecting line, an icon, an optional time, a badge, a two-line preview and an expand button. The row and the button both carry a select action named with the prefix and the index. When an item is selected, a modal spec opens with the detail of that item.

## Overlay mode and the local sink
Lines: 1347-1534
In overlay mode the panel is a floating box whose width depends on the rich flag. It can be filtered by a focusedOrbital name. The body depends on the data. With no subagents and no coordinator data it shows an empty note. With a focused orbital it shows a title with a count and the cards. Otherwise it shows the coordinator card when rich, a conversation or an event stream for the coordinator, and either rich cards or groups.

Groups are built without a map. A vector of keys keeps first-seen order and a parallel vector of vectors holds the members, found with position. A plain Vec is used here because it preserves insertion order and the groups are few. The groups are zipped with the names to build orbital_group specs.

The function ends by making a tuple of the spec and a flag saying whether the panel is in modal mode. render_with_local_sink then renders the spec with a closure that handles the select and close-modal events. strip_prefix finds the select events, parse reads the index, and the selected signal is set. A signal is copied into the closure, and the closure returns true for handled events and false for the rest.

```mermaid
sequenceDiagram
participant R as Row
participant S as local sink
participant G as selected signal
participant M as modal
R->>S: select event with index
S->>G: set Some index
G->>M: open detail
M->>S: close event
S->>G: set None
```

## Renderer impl and crate use
Lines: 1536-1550
The DioxusPatternRenderer impl names the pattern subagent-trace-panel and mounts Panel with cloned props, an owned view and the registry. The entity argument is not used. The crate registry registers this renderer by name, and all the patterns the specs name, such as typography, accordion, modal, badge and code-block, are defined elsewhere in the crate.
