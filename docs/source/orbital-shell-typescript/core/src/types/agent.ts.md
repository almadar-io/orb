## What this file is for
Lines: 1-18
This file defines the agent types, the contract between the language's agent, llm, workspace, session, memory and trace operator namespaces and their runtime implementations. It lives in the types folder of the TypeScript shell's core package. Everything it imports is a type: service params, event payload values, field values, a JSON schema, validation errors, orbitals, schemas, JSON and runtime values, and plan types. Using import type keeps the module free of runtime dependencies.

## Memory, compaction and LLM options
Lines: 20-93
AgentMemoryCategory is a string literal union of five categories. AgentMemoryRecord is an interface with an id, content, category, a strength between zero and one that decays unless pinned, a pinned flag, a scope of global or project, and two ISO timestamp strings. AgentCompactStrategy is a union of four strategies, and AgentCompactResult records token counts before and after, the strategy and an optional summary. AgentGenerateOptions has optional provider, model and maxTokens.

An interface describes the shape of an object. Optional members, marked with a question mark, may be absent.

## LLM tool-calling and search types
Lines: 95-171
The comment says these are language-level contract types, with the provider chat completion types being the wire format that the runtime handler maps to and from. The direction of dependency stays from core to nothing.

LlmMessage has a role union of system, user, assistant and tool, a content string, and optional toolCalls and toolCallId. toolCalls is a ReadonlyArray of LlmToolCall, so consumers cannot change it. LlmToolCall holds an id, a name and a JSON-encoded arguments string. LlmToolDef pairs a name and description with a JsonSchema. LlmCallToolsResult holds content, optional tool calls and LlmTokenUsage with prompt, completion and total counts. AgentCodeSearchResult carries a repo, a path and a url.

## Substrate results and session history
Lines: 173-257
These are the result shapes of the compose, behavior and validate operators: ValidateResult, RepairResult, PlannerResult, ExecutePlanResult and DispatchUpdatesResult. The comment explains they live in core because the compiled path needs them without depending on rabit. ServiceCallResult is the union of the five. None of them carries a shared literal tag, so despite the comment calling it discriminated, the members are told apart by their fields.

SessionHistoryEntry has a role, content and a numeric epoch millisecond timestamp. isSessionHistoryEntry is a type predicate taking a RuntimeValue. It checks typeof and null, then uses the in operator and typeof on each field, which narrows the value without a cast.

```mermaid
classDiagram
ServiceCallResult <|-- ValidateResult
ServiceCallResult <|-- RepairResult
ServiceCallResult <|-- PlannerResult
ServiceCallResult <|-- ExecutePlanResult
ServiceCallResult <|-- DispatchUpdatesResult
```

## The agent and substrate contexts
Lines: 259-378
AgentContext is the runtime contract for the agent operators. The comments split methods into pure ones, usable in guards and synchronous, and effects that return Promises. It covers memory, the LLM, tools, context size, session and code search. When ctx.agent is undefined the operators return safe defaults, and the implementations live in another package.

LlmContext backs six llm operators, WorkspaceContext eleven workspace operators, SessionContext nine session operators, MemoryContext three memory operators and TraceContext two trace operators. Each is a small interface of methods, which lets the evaluator read from a context namespace and fall back to defaults when none is supplied.

```mermaid
flowchart LR
A[AgentContext] --> B[AgentMemoryRecord]
C[LlmContext] --> D[LlmMessage]
E[SessionContext] --> F[SessionHistoryEntry]
G[WorkspaceContext] --> H[Orbital]
```

## How the crate uses it
Lines: 378-378
The evaluator dispatches the namespaced operators to these interfaces, and runtime packages named in the comments supply the implementations. Those packages are defined elsewhere.
