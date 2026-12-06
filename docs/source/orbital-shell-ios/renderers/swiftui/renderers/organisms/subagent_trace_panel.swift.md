## What this file is for
Lines: 1-100
This file draws the subagent trace panel organism for the iOS shell's SwiftUI renderers. It shows what an agent run did: the coordinator's messages and activities, and the work of each subagent, as a compact overlay list or as a timeline tab with a detail modal. The tier comment says organisms are List, Form or ScrollView fragments.

The file starts with an enum named AtomTrace that has no cases. An enum with no cases cannot be instantiated, so it is used as a namespace for static helpers. The dictionary activityLabels maps activity type names such as tool_call or plan_committed to readable labels, and fileOperations maps ls, read_file, write_file and edit_file to short verbs.

time converts a millisecond timestamp into HH:mm:ss text using a DateFormatter with the current locale. quote encodes a string as JSON with JSONEncoder, turning a failure into two quote characters with try, a question mark and flatMap.

json renders an AnyCodable as JSON text. It is a switch over the enum cases null, bool, int, double, string, array and dict. A switch on an enum must cover every case, which the compiler checks. Whole doubles print as integers, arrays and dicts recurse with a growing depth, and dict keys are sorted so output is stable. The pretty flag adds newlines and two-space indents.

prettyJSON takes raw text. It first checks with JSONSerialization that the text is valid JSON, then reformats it character by character with a small state machine: it tracks the depth, whether it is inside a string and whether the last character was an escape. It drops existing whitespace, keeps empty brackets together, and adds a newline after commas and opening brackets. A nested function newline writes the indent.

```mermaid
flowchart LR
A[AnyCodable] --> B[json]
C[raw text] --> D[prettyJSON]
B --> E[Code block]
D --> E
```

## Previews and activity conversion
Lines: 102-249
preview shortens text to a limit with an ellipsis, summarize lists the first three argument keys, and compact renders a value as one line of at most 240 characters. These truncations are for display only. statusIcon maps a status to an icon name through a switch with a default case. lastMessage reads the last message of a subagent. groups collects subagents by orbital name, keeping first-seen order in an array and using a dictionary with a default subscript, and returns an array of named tuples.

subagentActivities converts each subagent message to a tool_call node when it has a tool name and a message node otherwise, using AtomKit.node, defined elsewhere. coordinatorItems uses flatMap with a switch on the activity type, so one activity can produce zero or more nodes: unknown types return an empty array and are dropped.

roleVariant, timelineIcon, timelineLabel, timelinePreview and timelineTime are switch-based helpers for the timeline. They take a source of message, activity or subagent and a data value, and return an icon name and tone, a label, a preview line and an optional time. A tuple with named elements is the return type of timelineIcon. The preview builds strings with interpolation, such as a tool name and the first eight characters of a call id.

```mermaid
flowchart LR
A[source and data] --> B[timelineIcon]
A --> C[timelineLabel]
A --> D[timelinePreview]
A --> E[timelineTime]
```

## Small building blocks
Lines: 251-367
AtomTraceEntry is a plain struct with a source, a data value and an index. AtomTraceScroll is a generic View over a Content type bounded by View. Its init takes the content as a closure marked ViewBuilder and calls it once. The body uses ViewThatFits in the vertical direction: it first tries the content as is, and if it does not fit in the cap, it falls back to a bounded scroll view that scrolls to a trace-end marker on appear and when the count changes, when autoScroll is on. The frame limits the height to cap.

AtomTraceDot draws a circle that can pulse. It reads the reduce motion setting from the environment and does not animate when the user has asked for less motion, which is an accessibility choice visible in the code. Its State value dim starts a repeating, auto reversing animation.

AtomTraceRow draws one activity as an icon, text and time. A private computed property spec returns a tuple with an icon, a tone and an AnyView, built by a switch on the activity type. Monospaced runs, defined elsewhere, show tool names in bold and arguments in muted text. AtomTraceStream stacks rows with ForEach.

```mermaid
stateDiagram-v2
[*] --> Fits
Fits --> Scrolling : content taller than cap
Scrolling --> Scrolling : count changes
```

## Coordinator and subagent cards
Lines: 369-536
AtomTraceCoordinatorCard finds the last coordinator_decision and plan_committed activities with last(where:), written as a trailing closure, and filters the pending_question ones. It draws a card only if any exists: the chosen organism and its prior value, the reason, the plan as badges in an AtomFlowLayout, and the pending questions with pluralised headings built from conditional expressions.

AtomTraceSubagentRow is the compact row: a status icon, name, role badge and the last message or task. AtomTraceOrbitalGroup counts running and complete subagents with filter and draws a header plus one row for each.

AtomTraceRichCard is the detailed card. Computed properties choose a dot colour from the status, a role variant, and a duration string formatted as milliseconds or seconds with String(format:). Its body shows the dot, name, role, duration and task, followed by the activity stream in a capped scroll, or an italic waiting message when there is nothing yet.

```mermaid
flowchart LR
A[activities] --> B[Coordinator card]
C[subagents] --> D[Orbital group]
C --> E[Rich card]
D --> F[Subagent row]
```

## Chat rows and the detail view
Lines: 538-702
AtomTraceChatRow draws one conversation message. A tool message is parsed with prettyJSON and shown inside an AccordionMoleculeView, with a plain monospaced fallback when the content is not JSON. Other roles show a role badge, an optional Reasoning accordion with markdown, the content as markdown and an accordion of tool calls. The helper toolCallItems maps calls to accordion items with enumerated, building ids from a prefix, the row index and the offset. AtomTraceConversation stacks the rows.

AtomTraceDetail shows one selected entry in full. Its body switches on the entry source and, for activities, again on the type. It uses small helpers head, which draws a badge and time, and code, which draws a JSON code block. A message shows reasoning, content and tool calls; each activity type shows its own fields; a subagent shows its name, task and activity stream.

```mermaid
classDiagram
AtomTraceConversation --> AtomTraceChatRow : rows
AtomTraceDetail --> AtomTraceEntry : shows
AtomTraceChatRow --> AccordionMoleculeView : tool output
```

## The panel itself
Lines: 704-900
SubagentTracePanelOrganismView reads subagents, coordinatorActivities and coordinatorMessages from props. The mode prop picks tab or overlay, and the rich flag is on in tab mode or at disclosure level three and above. A State value, selected, holds the entry shown in the detail modal.

header draws the title and an optional close button. entries concatenates messages, activities and subagents into one array of AtomTraceEntry values with the plus operator. timelineRow draws a dot, a connecting line unless last, the icon, time and label, a two line preview and an Expand button, and tapping sets selected. detail is a ZStack with a scrim that clears the selection and a ModalMoleculeView holding AtomTraceDetail.

coordinatorSection shows the conversation when messages exist, otherwise the coordinator events, each in a capped scroll. tabPanel shows the header and a LazyVStack of timeline rows, or a no activity message, with the detail overlay when something is selected. overlayBody filters subagents by the focusedOrbital prop and picks one of three layouts: empty, a focused orbital with cards or rows, or a full list with coordinator parts and either rich cards or orbital groups.

```mermaid
stateDiagram-v2
[*] --> TabMode
[*] --> OverlayMode
TabMode --> Detail : expand entry
Detail --> TabMode : close
```

## Overlay shell, body and entry point
Lines: 901-907
The overlayPanel property finishes here: it wraps the overlay body in a capped scroll sized by the screen height, applies a width by richness, and adds surface image, background, backdrop, clip, border and a popover shadow, aligned to the trailing edge. The atom modifiers are defined elsewhere.

```mermaid
flowchart LR
A[overlayBody] --> B[AtomTraceScroll]
B --> C[Styled panel]
```

## The body
Lines: 908-915
body is a plain conditional. In tab mode it shows the tab panel. Otherwise it shows the overlay panel only when the open prop is true, and shows nothing when it is false. Both branches mark the group as an accessibility container.

## How the rest of the crate uses it
Lines: 916-924
SubagentTracePanelRenderer is a ViewBuilder function returning AnyView. Type erasure lets a registry defined elsewhere store every renderer under one signature of props, optional modifier and onEvent. All the Atom prefixed types in this file are internal helpers of this one panel.
