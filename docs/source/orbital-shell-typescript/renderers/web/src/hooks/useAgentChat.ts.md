## What this file is for
Lines: 1-23
This file defines useAgentChat, which its own header calls a stub implementation of agent chat. It gives UI components the shape of a chat hook, with messages, status, activities and actions, but does not yet call a real agent. The send message action, for example, only appends a canned reply, and several TODO comments mark the gaps. Because other code already depends on the types, the stub keeps the contract stable until the real API arrives.

It starts with a use client directive, imports useState and useCallback, a DeepAgentInterrupt type from the generation hook file, core types FieldValue and OrbitalSchema, and a logger. ChatMessage is an interface with an id, a role that is a union of user, assistant and system, content and a timestamp.

## Activity and todo types
Lines: 22-72
AvatarRole and FileOperation are string literal unions. Activity is a discriminated union with six members, each tagged by a type field: message, tool_call, tool_result, file_operation, schema_diff and error. A discriminated union lets a switch on the tag narrow every other field. TodoActivity, Todo, DiffHunk and SchemaDiff describe a task list and unified diff hunks; DiffHunk has start and line counts and a list of lines tagged add, remove or context. AgentStatus is a union of five states.

```mermaid
stateDiagram-v2
[*] --> idle
idle --> running : sendMessage
running --> idle : reply added
running --> complete : generation done
running --> error : failed
```

## Options and result
Lines: 74-98
UseAgentChatOptions carries an app id and callbacks for completion, schema change and error. UseAgentChatResult lists the state fields and the action functions: sendMessage, startGeneration, continueConversation, resumeWithDecision, cancel, clearMessages and clearHistory. The async actions return Promise of void.

## The hook body
Lines: 100-215
Nine pieces of state are created with useState. The thread id is read only, since no setter is destructured. sendMessage sets loading and running, adds a user message with an id from Date.now, logs, adds an assistant message that says chat is not implemented, returns to idle and calls onComplete with optional chaining. A catch block stores the error text, normalised with an instanceof check, and a finally block clears the loading flag. startGeneration takes the first skill when given an array, waits a hundred milliseconds with a promise wrapped setTimeout, and reports complete. continueConversation only logs. resumeWithDecision clears the interrupt. cancel resets state and clearHistory empties every list. The log calls with an arrow function defer building their payload until the level is enabled. The hook returns one object with all fields.

The hooks barrel re-exports useAgentChat, and chat panels elsewhere consume it.
