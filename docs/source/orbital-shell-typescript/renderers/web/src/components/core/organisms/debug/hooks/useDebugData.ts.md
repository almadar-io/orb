## What this file is for
Lines: 1-47

useDebugData is a React hook that gathers the data of all the debug registries into one state value for the RuntimeDebugger. The header says it polls registries and also includes verification data: checks, transitions and bridge health. It sits in the hooks folder of the debug area of the organisms.

The imports show where the data lives. Each registry is a module in the renderer's lib folder: traitRegistry, tickRegistry, guardRegistry, entityDebug, debugRegistry and verificationRegistry. From each the hook takes a getter, a subscribe function when there is one, and the type of the entries. Importing types with the inline type keyword in the same braces keeps the type imports out of the compiled output. The file starts with a 'use client' directive.

## The data shape
Lines: 49-62

DebugData is an exported interface. It holds the lists of traits, ticks, guards and events, an entity snapshot that may be null, a nested verification object with checks, transitions, a bridge health value that may be null and a summary, and a lastUpdate timestamp. A single value of this type is what the debugger and its tabs read.

```mermaid
classDiagram
DebugData --> TraitDebugInfo : traits
DebugData --> TickExecution : ticks
DebugData --> GuardEvaluation : guards
DebugData --> DebugEvent : events
DebugData --> EntitySnapshot : entitySnapshot
```

## The hook
Lines: 64-136

useDebugData starts with useState and a lazy initializer: passing a function runs it only on the first render, which builds an empty DebugData with a zeroed summary.

One useEffect with an empty dependency array runs once on mount. It first calls attachTimelineReader, which returns a detach function. It defines updateData, which calls every getter and replaces the whole state with a fresh object. It calls updateData once for the initial load and then registers it as the callback for five subscriptions: traits, ticks, guards, debug events and verification. Each subscribe function returns an unsubscribe function.

Entities have no subscription, so the hook polls instead: setInterval every 500 ms updates the entity snapshot using the functional form of setData, which spreads the previous state and replaces two fields. The effect returns a cleanup function that calls every unsubscribe, clears the interval and detaches the timeline reader. Without this cleanup the listeners would leak when the debugger unmounts. The hook returns the current state.

How the crate uses it: RuntimeDebugger calls this hook once and passes slices of the result to each tab. The debug index re-exports the hook and the DebugData type.
