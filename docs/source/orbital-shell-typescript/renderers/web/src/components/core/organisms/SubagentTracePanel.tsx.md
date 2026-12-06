## What this file is for
Lines: 1-74

SubagentTracePanel is a side panel that shows what the generator's subagents and coordinator are doing. The header says density follows a disclosure level: levels one and two get a compact view with a name, a role badge and the last message, and levels three and four get a rich view with a full activity stream. It composes layout, typography, badge, icon, button, Modal, Accordion, CodeBlock and MarkdownContent, reads the trace view-model types from the core package, and owns no transport. The caller passes already-mapped data.

The types imported from core (TraceActivity, TraceActivityItem, TraceSubagent, TraceSubagentMessage, TraceChatMessage, JsonValue, ToolArgs) are defined elsewhere. TraceDisclosureLevel is a union of the numbers one to four. SubagentTracePanelProps takes subagents, an optional focusedOrbital, disclosureLevel, an open flag, an optional onClose, coordinatorActivities and coordinatorMessages. The comments say that when messages are present they win over activities for the coordinator section. The mode prop is a union of overlay and tab: overlay is a floating panel that respects open, while tab is full width, always rich and always visible.

## Small helper functions
Lines: 75-138

A block of plain functions sits before the components. groupByOrbital builds a Map from orbital name to subagent list, using the nullish coalescing operator to file orbital-less subagents under a label that the caller passes in. statusIconName is a switch on the status type that returns an icon name. lastMessage returns the last message of a subagent, or undefined if there are none.

formatHHMMSS uses Intl.DateTimeFormat with a locale argument to produce a time of day. compactJson returns an empty string for null, returns strings as they are, and otherwise serializes to JSON, cutting it at 240 characters with an ellipsis. It wraps JSON.stringify in try and catch, since stringify can throw on circular data. tryPrettyJson returns pretty-printed JSON or null. summarizeArgs lists up to three argument keys, and previewText cuts text to a maximum length. All of these are pure functions with no state.

## Converting activities and the overlay rows
Lines: 140-347

coordinatorToActivityItems maps page-level TraceActivity values to the simpler TraceActivityItem values with flatMap. The switch on the activity type returns a one-element array for kinds that map and an empty array for kinds that do not, so flatMap both converts and filters. The switch lists every variant, and with no default the compiler can check that the union is covered.

CoordinatorSnapshot is an interface that uses Extract to pick single members out of the TraceActivity union. pluckCoordinatorState loops over the activities and keeps the latest decision and plan and all pending questions.

InlineActivityRow is a component that renders one row per activity type: a tool call, a tool result with a success or failure icon, a message with a role-dependent icon, an error, and a fallback that prints the type and compact JSON. InlineActivityStream renders the rows and uses useRef and useEffect to scroll an end marker into view when the number of activities changes, so the list follows new output.

```mermaid
flowchart LR
A[TraceActivity] --> B[coordinatorToActivityItems]
B --> C[TraceActivityItem]
C --> D[InlineActivityStream]
D --> E[InlineActivityRow]
```

## Coordinator card, subagent rows and chat messages
Lines: 342-647

CoordinatorCard shows the coordinator's chosen organism, its plan's orbitals as badges, and pending questions. It returns null when none of the three exists. Singular and plural counts use separate translation keys rather than computing a plural, so each language can word them.

subagentMessagesToActivities turns a subagent's messages into activity items: a message with a tool becomes a tool call, and the rest become system messages. SubagentRow is the compact line with a status icon, name, role badge and the last message or task. OrbitalGroup shows a header for an orbital with a count of running or finished subagents. SubagentRichCard shows a status dot, role badge with a variant picked from the role, a duration formatted in ms or seconds, the task, and an inline stream in a scroll box.

roleBadgeVariant is a Record from chat role to badge variant. ChatMessageRow handles one chat message. A tool message is pretty-printed as JSON in a CodeBlock when it parses, or as plain text, inside an Accordion. Other messages show a role badge, optional reasoning in an accordion, markdown content and tool calls as an accordion with one item per call. CoordinatorConversation maps all messages and also scrolls to an end marker.

```mermaid
classDiagram
SubagentTracePanel --> OrbitalGroup : compact
SubagentTracePanel --> SubagentRichCard : rich
OrbitalGroup --> SubagentRow : lists
SubagentRichCard --> InlineActivityStream : shows
SubagentTracePanel --> CoordinatorConversation : messages
```

## Tab mode timeline and detail view
Lines: 649-901

For tab mode the file defines TimelineItem, a discriminated union on the source field with message, activity and subagent members. buildTimelineItems concatenates the three input lists into one array. Four small switch functions then map an item to an icon with a color, a translated label, a preview string, and a time label. Each switch is exhaustive over the source, and the inner switch on activity type has a default case for the many kinds not specially treated.

TraceDetailContent is a function component that returns a React element for the modal. It switches on the item source and then on the activity type, and shows badges, timestamps, pretty JSON in CodeBlock, markdown for reasoning and content, and an accordion for tool calls. For a subagent it shows the role, name, task and an inline stream with auto scroll off.

## The main panel: tab mode
Lines: 903-1033

SubagentTracePanel destructures its props with mode defaulting to overlay and keeps the remaining props for domPassthrough. It holds the selected timeline item in useState. In overlay mode with open false it returns null. isRichMode is true in tab mode or at level three and above.

In tab mode it builds the timeline and renders a header with an optional close button, an empty message when there is no data, or the list. Each row is pressable through pressableProps and opens the detail modal. A small expand button calls stopPropagation so the row's own click does not also fire. A Modal at the bottom shows the selected item, with a title built from its label and time.

## The main panel: overlay mode
Lines: 1035-1188

Overlay mode filters the subagents by the focused orbital and picks a width class depending on whether rich mode applies. With no subagents and no coordinator data it renders an empty message that names the focused orbital when there is one. When an orbital is focused it shows a flat list, rich cards or compact rows.

Otherwise it groups subagents by orbital and plucks the coordinator state. The body shows the coordinator card in rich mode, then either the coordinator conversation (when messages exist) or the converted activity stream, then rich cards or orbital groups. The file ends by setting displayName and exporting the component as the default export too.

How the crate uses it: it is one of the organisms exported from the organisms index and is meant to be fed by a builder page that holds the generation trace. The mapping of runner events into the Trace types is done outside this file.
