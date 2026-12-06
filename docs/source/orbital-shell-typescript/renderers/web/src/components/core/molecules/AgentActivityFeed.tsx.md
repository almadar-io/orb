## What this file is for
Lines: 1-59
AgentActivityFeed.tsx is the one place that turns the agent's activity records into rows on screen. The header calls it the one row renderer for TraceActivity, a type from @almadar/core, which rabit's mapSSEToTraceActivities produces from server events. Every persona's chat surface mounts it with the activities its manifest's activity audience selects.

The imports include TRACE_ACTIVITY_TYPES, a runtime list from core, and the types SemanticChangeKind and TraceActivity. It also pulls in sibling molecules Accordion, EmptyState and MarkdownContent, and atoms from the core barrel.

AgentActivityJumpTarget is a small exported interface of orbital, optional trait and optional transition, the address a Jump button sends to a canvas. CHANGE_KIND_ICON is a Record over SemanticChangeKind, a union type, so the compiler forces an icon for every kind of schema change. KNOWN_ACTIVITY_TYPES is a ReadonlySet built from the core list. RowColor is a union of five names, and RowSpec describes one row: icon, color, optional animation, text, details and an optional raw string. The comment says raw is shown verbatim under an accordion and never cut.

```mermaid
flowchart LR
A[TraceActivity] --> B[describe]
B --> C[RowSpec]
C --> D[AgentActivityRow]
E[CHANGE_KIND_ICON] --> B
```

## Jump targets and row facts
Lines: 61-112
jumpTargetOf is a function with a switch on activity.type. TraceActivity is a discriminated union, so inside each case TypeScript narrows the type and orbitalName is known to exist. orbital_started and orbital_done return just the orbital. schema_change adds trait and transition by conditional spreads, so a key is present only when the value is not undefined. The default branch returns undefined.

RowFacts holds two things a row can only learn from its list: settled for an orbital_started whose run finished, and readyCount for a done row. activityRowFacts is a generic function over T, taking a list and an activityOf function that maps an item to an activity or null, which lets different feeds reuse it. It makes neutral facts for all items, then walks the list. A Map from orbital name to a stack of start indices records open starts. An orbital_done pops the latest open start and marks it settled and adds the orbital to a ready set. A done row records how many distinct orbitals finished and resets the set.

```mermaid
stateDiagram-v2
[*] --> Started
Started --> Settled : orbital_done
Settled --> [*]
Started --> Started : another start
```

## Describing each activity
Lines: 114-200
describe is a long switch that returns a RowSpec for every activity type: message, tool_call, tool_result, file_operation, schema_diff, error, coordinator_decision, plan_committed, pending_question, clarification_question, analysis, orbital_started, orbital_done, schema_change, done, cancelled and llm_response. Text comes from the translate function t with parameters, so labels are localised. Optional parts use spreads in arrays and objects, and a type guard filter, written d is string, removes undefined values with correct typing. An orbital_started row shows a spinning loader until facts say it settled.

The default branch assigns the activity to a variable of type never. That is an exhaustiveness check: if a new variant is added to TraceActivity and not handled, the assignment fails to compile. At runtime it throws an Error that shows the value.

## LLM rows and the row component
Lines: 202-333
LlmResponse is Extract<TraceActivity, { type: 'llm_response' }>, a utility type that picks one variant out of a union. llmSummary joins the service and model, duration in seconds, token counts and cost into one line. LlmSection shows a label and monospace text. LlmResponseRow wraps those inside an Accordion, collapsed by default, with the response, system prompt, user prompt and tool calls.

AgentActivityRowProps has the activity, onJump, facts and toolLabel. AgentActivityRow first guards against an activity type missing from KNOWN_ACTIVITY_TYPES and shows an unknown notice, which protects the feed from newer servers. It then renders llm responses with the special row, and non system messages as chat bubbles: the user's on the right as plain text, the assistant's through MarkdownContent. Everything else uses describe: an icon, the text, an optional accordion for raw content, the detail lines, and a Jump button shown only when onJump and a target both exist.

## Conversations and the feed
Lines: 335-457
AgentThinkingRow shows a spinner with role status and aria-live polite so assistive tools announce it. AgentConversation holds a prompt, a start time and activities. groupIntoConversations loops through activities and starts a group at each user message, or when none exists yet.

ConversationRows computes facts and maps the activities to rows with keys. EarlierConversations lists older conversations in a multiple-open Accordion, each titled with its prompt and showing its rows without the first item when a prompt exists. AgentActivityFeedProps adds working, onJump, empty texts, followLatest and className.

AgentActivityFeed keeps a ref to an end marker and a useEffect that scrolls it into view when the count or working flag changes. It groups conversations, treats all but the last as earlier, shows an EmptyState when there is nothing, and otherwise renders earlier, current rows, the thinking row and the end marker. A ref is a mutable box that does not trigger a re-render.

```mermaid
flowchart LR
A[AgentActivityFeed] --> B[EarlierConversations]
A --> C[ConversationRows]
A --> D[AgentThinkingRow]
C --> E[AgentActivityRow]
```

## How the rest of the crate uses it
Lines: 456-457
displayName is set on the feed and the row. AgentChatFeed in the next file imports AgentActivityRow, AgentThinkingRow and activityRowFacts from here. Where rabit maps server events is defined elsewhere.
