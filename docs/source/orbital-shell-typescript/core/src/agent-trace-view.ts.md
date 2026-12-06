## What this file is for
Lines: 1-47

This module defines the view-model for the studio's agent trace interface: the shapes that components such as the chat bar and the subagent trace panel read to draw a conversation with an agent. It was promoted out of the builder app so the components can move into the UI package without depending on agent-trace, rabit or builder-local hooks. The header stresses that these are pure presentation shapes, not what the runtime produces.

The imports bring in toPayloadValue, JsonValue and ToolArgs from the shared json types, SemanticChangeKind from the changeset types, LlmCallMeta from the server-sent-event types, and EventPayloadSchema with its EventPayload type from the expression types. Arbitrary tool payloads use JsonValue and ToolArgs instead of unknown, which keeps the types closed.

The first group is small leaf shapes. AppToolKind is a union of three string literals: input, read and invalid. TraceAvatarRole names user, assistant and system. TraceFileOperation lists the four file actions. TraceDiffLine and TraceDiffHunk are interfaces that describe one line and one hunk of a unified diff.

A string literal union is a type whose only values are the listed strings, so the compiler rejects any other spelling.

```mermaid
flowchart LR
A[TraceDiffHunk] -->|has many| B[TraceDiffLine]
C[AppToolKind] --> D[Leaf shapes]
E[TraceAvatarRole] --> D
```

## The TraceActivity union
Lines: 48-107

TraceActivity is a discriminated union: every variant carries a type field with a distinct literal, so checking that field tells the compiler which other fields exist. There are seventeen variants, including message, tool_call, tool_result, file_operation, schema_diff, error, coordinator_decision, plan_committed, pending_question, clarification_question, analysis, orbital_started, orbital_done, schema_change, done, cancelled and llm_response.

Several variants have optional fields marked with a question mark, such as isStreaming and isExecuting. The tool_call variant records the arguments as argsText, exactly as the model wrote them, and tool_result carries the answer text. The clarification_question variant nests an array of candidate objects and a level that is one of organism, molecule or atom_trait.

A discriminated union lets a switch on the type field narrow the value to one variant inside each branch.

```mermaid
classDiagram
class TraceActivity
TraceActivity <|-- message
TraceActivity <|-- tool_call
TraceActivity <|-- tool_result
TraceActivity <|-- schema_change
TraceActivity <|-- llm_response
```

## Selecting activities for an audience
Lines: 108-159

TRACE_ACTIVITY_TYPES is a constant array of every type string. It ends with as const satisfies ReadonlyArray of the activity type field. The as const part freezes the array into a tuple of literals, and satisfies checks it against the union without widening it, so the compiler flags a missing or misspelled entry.

TraceActivityAudience is an interface that says which activities one audience sees: a list of types, plus optional message roles and optional schema change kinds. An omitted optional list means every value is shown.

selectTraceActivities takes a readonly array of activities and an audience and returns a new array built with filter. The callback is a closure over the audience. It drops activities whose type is not listed, then narrows message and schema_change activities by their role or change kind when the audience restricts them.

traceActivityPayload wraps one activity as the payload a host delivers for a live step. It converts the activity with toPayloadValue and parses it through EventPayloadSchema, which is a runtime schema defined elsewhere. Absent optional fields are dropped.

```mermaid
sequenceDiagram
Host->>selectTraceActivities: activities and audience
selectTraceActivities->>Host: filtered activities
Host->>traceActivityPayload: one activity
traceActivityPayload->>Host: EventPayload
```

## Items, subagents and chat messages
Lines: 160-256

TraceActivityItem is a second union, used by the inline activity row and stream. It differs from TraceActivity: a message role may also be tool and may carry a label, the coordinator and plan variants are absent, and a milestone variant exists. Tool arguments and answers are text.

TraceSubagentMessage and TraceSubagent describe the live state of a subagent: id, name, role, status of running, complete or error, the task, a flat list of messages, an optional duration and an optional timeline of TraceActivityItem values held in a ReadonlyArray, which stops consumers from mutating it.

TraceChatMessageToolCall and TraceChatMessage mirror the tool-loop chat message used by the coordinator conversation: role, content, optional tool calls, tool call id, tool name and reasoning content. Finally AgentTraceState gathers the activities, subagents, coordinator messages and an overall status of idle, running, paused, complete or error.

## How the crate uses it
Lines: 256-256

The file is only types and two small functions, so other modules and the UI package import its shapes to render a trace and to deliver a live step. How exactly the components consume it is defined elsewhere, but the file itself says it is the canonical set of render shapes for the studio's agent trace.
