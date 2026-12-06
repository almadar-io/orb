## The minimal trait definition
Lines: 1-29
This file defines TraitDefinition, the flat shape that the circuit store keeps its initial state from. It imports only types: EventId and TraitId from identity.js, SExpr from expression.js and TraitEventListener from trait.js. The interface is a stripped-down form of a trait, with just what state machine processing needs.

TraitDefinition has an optional id, which the comment calls the stable lookup key when present and says the machine is keyed by name when absent. It has a name, a states array of objects with a name and optional isInitial, and a transitions array. Each transition has from, which may be a single string or an array of strings, a target to, an event, an optional event id, an optional guard and effects as SExpr values, and an optional onEffectError. The latter names a compensating transition to take when effects fail, a state and its own effects, and the comment tags it RCG-04. A last optional field holds cross-trait event listeners as TraitEventListener values.

The idea shown is a union type for from: string or string array, so one transition can leave from several states. Inline object types inside Array generics describe nested shapes without naming them.

```mermaid
flowchart LR
A[TraitDefinition] --> B[states]
A --> C[transitions]
A --> D[listens]
C --> E[onEffectError]
```

The barrel file index.ts re-exports the type. The circuit store and state machine processing use it instead of the full Trait type from trait.ts, so they depend on less.

```mermaid
classDiagram
TraitDefinition --> TraitEventListener : listens
TraitDefinition --> TraitId : id
```
