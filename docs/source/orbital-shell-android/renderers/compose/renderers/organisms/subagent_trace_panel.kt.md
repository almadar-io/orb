## What this file is for
Lines: 1-60
This file holds SubagentTracePanelRenderer, an organism-tier Compose renderer that shows what an AI coordinator and its subagents are doing: chat messages, tool calls, results, file operations, schema diffs and the coordinator's plan. It is the longest renderer in the folder, so most of it is private helper functions and composables that only this file can see.

The top defines private lookup tables with mapOf: traceActivityLabels turns activity type codes such as tool_call into readable labels, and traceFileOperations maps ls, read_file, write_file and edit_file to short verbs. A private Json instance is built with pretty printing, under OptIn for an experimental serialization API. A private class TraceEntry pairs a source name, message, activity or subagent, with its JSON data. Private at top level in Kotlin means visible only inside the file, much like a Rust item without pub.

## Small formatting helpers
Lines: 45-103
Short functions follow. traceNumber reads a double from an object key with a default of zero. traceTime formats a millisecond timestamp as hours, minutes and seconds with SimpleDateFormat. tracePretty wraps parsing and re-encoding in runCatching, which turns an exception into a Result, then getOrNull gives null on failure, so non JSON text is simply not pretty printed. tracePreview and traceCompact shorten text with take and an ellipsis; the limits are 120 and 240 characters. traceSummarize lists up to three argument keys. Two when expressions map a status to an icon name and a role to a badge variant.

traceSubagentActivities converts a subagent's messages into activity objects: a message with a tool name becomes a tool_call, others become system messages. traceCoordinatorItems maps coordinator activities of known types into display items with flatMap, and unknown types return an empty list so they are dropped.

```mermaid
flowchart LR
A[subagent messages] --> B[traceSubagentActivities]
C[coordinator activities] --> D[traceCoordinatorItems]
B --> E[TraceStream]
D --> E
```

## Entry helpers and building blocks
Lines: 105-244
traceIcon, traceLabel, tracePreviewOf and traceTimeOf each take a TraceEntry and use nested when expressions on the source and then on the data to pick an icon and colour, a label, a one line preview and a time. They return a Pair for the icon, built with the to function.

traceCode and traceToolCallItems build JSON descriptions for a code block and accordion items. Then come private composables. TraceScroll holds a scroll state and a LaunchedEffect keyed on the item count and the maximum scroll value, which scrolls to the bottom as items arrive, a common chat pattern. TraceDot draws a small pulsing circle with an infinite transition, and skips the pulse when the system animation scale is zero, a reduced motion check. TraceRow draws one activity line with a glyph, monospace text and a time. TraceStream lists the rows.

```mermaid
stateDiagram-v2
Pulsing --> Steady : status not running
Steady --> Pulsing : status running
```

## Coordinator and subagent cards
Lines: 246-400
TraceBadges shows labels in a FlowRow, with OptIn for the experimental layout API. TraceCoordinatorCard finds the last coordinator decision, the last committed plan and the pending questions, returns early when none exist, and otherwise draws the organism, why it changed, the planned orbitals and the questions. TraceSubagentRow and TraceOrbitalGroup form the compact view: a group header counts running or done subagents, followed by one row per subagent with a status icon, role badge and last message.

TraceRichCard is the detailed view: a status dot, name, role badge, duration formatted as milliseconds or seconds, the task, and a scrolling stream of activities, or a hint when there is no log. TraceChatRow draws a coordinator chat message. Tool messages become an accordion with pretty printed JSON; other roles show a badge, an optional reasoning accordion, markdown content and tool call accordions.

```mermaid
flowchart LR
A[subagents] --> B[TraceOrbitalGroup]
B --> C[TraceSubagentRow]
A --> D[TraceRichCard]
D --> E[TraceStream]
```

## Detail view and the main renderer
Lines: 402-667
TraceDetail shows one selected entry in full. It declares two local composable functions, head and code, and branches on the source and the activity type to show a header badge, a time, and the full arguments or result in a code block. SubagentTracePanelRenderer is the entry point. It reads the close event, the mode, a disclosure level, the focused orbital, and the subagents, coordinator activities and messages. rich is true in tab mode or at level three. selected is remember state holding an optional TraceEntry.

In tab mode it builds one list of entries from messages, activities and subagents and shows a LazyColumn timeline with a dot and line, an icon, time, label and preview. Selecting an entry opens a modal frame with TraceDetail over a scrim, and tapping the scrim clears the selection. When not in tab mode and the open flag is set, a panel at the top end shows the subagents, filtered by focusedOrbital, either as rich cards or grouped by orbital with mutable maps that keep insertion order. The panel sends only the close event; everything else is local state.

```mermaid
sequenceDiagram
User->>Timeline row: tap
Timeline row->>selected: set entry
selected->>AlmadarModalFrame: show TraceDetail
User->>Scrim: tap
Scrim->>selected: clear
```

The shell resolves this renderer by pattern name. The runtime supplies the trace data through props, and the block renderers it calls, such as AccordionRenderer and MarkdownContentRenderer, are defined in sibling files.
