## What this file is for
Lines: 1-25
This module executes client effects: the instructions the server returns after processing an event. The header calls it the core of the dual execution model, where the server decides and the client carries out render-ui, navigate and emit effects. It is used by both the builder preview and compiled shells.

It imports FieldValue from core, the effect and config types from the renderer's types file, and createLogger from the logger package. A module-level logger named almadar:ui:effects:client is created once.

## Running a list of effects
Lines: 26-105
executeClientEffects takes an array of ClientEffect and a ClientEffectExecutorConfig. It returns early for an empty or missing list, then loops, calling executeEffect inside try and catch. An error in one effect is logged and the loop continues, so later effects still run. The log call passes a closure that builds the fields, a lazy form that avoids building strings when logging is off. After the loop it calls the optional onComplete callback with optional chaining.

executeEffect destructures the effect tuple into a type and the remaining args, then switches on the type. Each case casts args to a tuple type: render-ui gets a slot and a pattern config or null, navigate gets a path and optional params, emit gets an event and optional payload. The switch is a closed dispatch on a string tag; the default branch logs a warning.

```mermaid
flowchart LR
A[executeClientEffects] --> B[executeEffect]
B -->|render-ui| C[renderToSlot]
B -->|navigate| D[navigate]
B -->|emit| E[eventBus emit]
```

## The individual handlers
Lines: 106-145
Three small private functions do the work: executeRenderUI calls config.renderToSlot, executeNavigate calls config.navigate, and executeEmit calls config.eventBus.emit. They are thin on purpose. The config object is dependency injection: the shell supplies the real slot manager, router and event bus, so this module owns no rendering or routing.

## Parsing raw effects
Lines: 146-196
parseClientEffect takes raw FieldValue data and returns a ClientEffect or null. It checks that the input is a non-empty array and that the first element is a string, logging a warning otherwise, then rebuilds a typed tuple for each known type. The casts such as args[0] as string are unchecked claims about wire data, so the shape rests on the server contract.

parseClientEffects maps an array through that function and filters out nulls with a type predicate, the TypeScript form of a narrowing filter: the signature effect is ClientEffect tells the compiler the result array has no nulls.

```mermaid
stateDiagram-v2
[*] --> Raw
Raw --> Typed : known type
Raw --> Dropped : invalid or unknown
Typed --> [*]
```

## Filtering and crate use
Lines: 197-223
filterEffectsByType is a generic function with a type parameter T constrained to the first element of ClientEffect. It uses Extract to compute the exact tuple type for that tag and a type predicate in the filter. getRenderUIEffects is the exported use of it for render-ui effects, returning tuples of a string slot and a pattern config or null.

Shells and the builder preview call executeClientEffects with the effects from a server response. Who calls parseClientEffects is defined elsewhere.
