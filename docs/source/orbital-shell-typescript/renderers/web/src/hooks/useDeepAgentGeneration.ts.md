## What this file is for
Lines: 1-16
This file defines useDeepAgentGeneration, which its header calls a stub implementation of deep agent generation. It gives the UI the shape of a generation hook, with requests, progress, interrupts and actions, but the actual call to a generation API is a TODO, and generate returns null after a short delay. It starts with use client and imports React hooks, the OrbitalSchema and FieldValue types from core and a logger.

## Types
Lines: 18-65
DeepAgentActionRequest describes a tool call that needs a human decision, with an id, a tool name, args as a record of FieldValue, allowed decisions as an array of the literals approve, edit and reject, and a status union. DeepAgentInterrupt carries an id, a type of tool_calls, confirmation or error, a list of action requests and a timestamp; the useAgentChat file imports this type. GenerationRequest holds a prompt, a status union and an optional result schema or error. GenerationProgress holds a stage, a percent and a message. UseDeepAgentGenerationResult lists state and five actions: generate, startGeneration, cancelGeneration, clearRequests and submitInterruptDecisions.

```mermaid
classDiagram
DeepAgentInterrupt --> DeepAgentActionRequest : actionRequests
UseDeepAgentGenerationResult --> GenerationRequest : requests
UseDeepAgentGenerationResult --> GenerationProgress : progress
```

## The hook
Lines: 67-166
useDeepAgentGeneration creates eight pieces of state with useState, including a progress object that starts idle. generate sets the loading flags and a starting progress, builds a request with an id from Date.now and status running, adds it to the list and sets it current. The try block logs, waits a hundred milliseconds on a promise wrapped timer, marks the request completed, sets the progress to complete and returns null. The catch block stores the message, marks the request failed and returns null, and the finally block clears the loading flags.

Note that the code mutates the request object in place, setting its status field, then passes the same reference to the setter. React compares by reference, so a state update with the same object may not cause a re-render; this is a stub behaviour worth knowing about.

startGeneration logs the skill name and calls generate. The unused options parameter has an underscore prefix, which signals intentional non use. cancelGeneration marks the current request failed with a message and resets flags. clearRequests empties the list and progress. submitInterruptDecisions logs with a lazy message and clears the interrupt. The hook returns one object.

The hooks barrel re-exports the hook, and the agent chat hook imports the interrupt type from this file.
