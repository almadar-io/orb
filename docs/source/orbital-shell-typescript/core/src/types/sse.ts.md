## What this file is for
Lines: 1-66
This file defines the server-sent event types of the agent wire. The header says the events are emitted by a private runtime package and consumed by public SDK clients, so the SDK-relevant subset is hoisted into the core package. The rules say to use only types already exported by core, to import nothing private, and to keep the discriminated union exhaustive.

SSEEventType is a union of thirty-one string literals, from start and message through tool_call, todo_update, file_written, schema_update, subagent_start, interrupt, error, complete, process_repair and snapshot_created. SSEEventBase is an interface with the type and a timestamp. StartEvent extends it, narrows type to the literal start and adds a data object with the thread id, skill and work directory. Interface extension with a narrowed literal is the pattern every event below follows.

## Message and tool events
Lines: 67-141
LlmCallMeta is a type alias, not an interface, and its comment explains why: a type alias stays assignable to EventPayload when it rides a bus payload or a service result, and an interface would not. It records the service, provider, model, prompts, token counts and cost. MessageEvent carries content, a role union, an isComplete flag and optional llm metadata. ToolCallEvent has a tool and ToolArgs, and ToolResultEvent has a JsonValue result and a success flag. TodoUpdateEvent holds a list of todos with a status union. TodoActivityType and TodoDetailEvent add detail per todo.

## File, schema and log events
Lines: 142-195
FileOperationEvent names the operation (ls, read_file, write_file or edit_file). FileWrittenEvent has a file type union. SchemaUpdateEvent carries a full OrbitalSchema with a version. GenerationLogEvent has a level union and optional JsonObject data. SubagentEvent wraps another event: its inner type is Exclude of SSEEventType and the literal subagent_event, so a subagent event cannot nest itself. Exclude is a utility type that removes members from a union.

## Subagent, interrupt and completion events
Lines: 196-301
SubagentStartEvent, SubagentProgressEvent and SubagentCompleteEvent track a subagent's task, progress and result. InterruptEvent lists action requests with allowed decisions of approve, edit or reject. ErrorEvent has an error string, optional code, failed orbitals and typed lines. CancelledEvent, CompleteEvent, AppCreatedEvent, SchemaPhaseValidatedEvent and SchemaPhaseUpdateEvent cover the end of a run and schema phases.

## Orbital, process and record events
Lines: 302-397
OrbitalAddedEvent and OrbitalSchemaCompleteEvent report progress through orbitals, with an optional OrbitalDefinition. The Process events record whether an orbital was built by a deterministic or llm method, and the repair events track error count and attempts. ChangesetRecordedEvent carries a summary of added, modified and removed counts, and SnapshotCreatedEvent records a snapshot and its reason.

## The union
Lines: 398-430
SSEEvent is a union of all thirty-one event interfaces. Since each has a distinct literal in its type field, it is a discriminated union: a switch on event.type narrows to the matching interface and the compiler can check that every case is handled.

```mermaid
flowchart LR
A[SSEEventBase] --> B[StartEvent]
A --> C[MessageEvent]
A --> D[ToolCallEvent]
A --> E[SchemaUpdateEvent]
A --> F[26 more events]
```

The barrel file index.ts re-exports the union and every event type. Public SDK clients type their onEvent callbacks with SSEEvent.

```mermaid
classDiagram
SSEEvent --> StartEvent : member
SSEEvent --> ToolCallEvent : member
SSEEvent --> SchemaUpdateEvent : member
SSEEvent --> CompleteEvent : member
SSEEvent --> SSEEventType : type tag
```
