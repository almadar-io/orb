## What this file is for
Lines: 1-10
This TypeScript module is the client host's record of where each trait is in its state machine. The header comment says the kernel decides every transition, so this book only stores the states that kernel responses report, which lets a render read them synchronously without asking the kernel.

It sits in the client folder of the kernel package of the TypeScript shell. It imports the TraitDefinition type from the core package and the RollbackCause, TraitState and TransitionObserver types from the sibling trait-types file. Both imports use import type, which tells the compiler the names are erased at build time and carry no runtime cost.

## Initial state helpers
Lines: 11-25
findInitialState takes a trait definition and returns the name of the state marked isInitial, else the first declared state, else the string unknown. It chains optional access and the nullish coalescing operator: the question mark dot short-circuits to undefined when states is missing, and the double question mark picks the next option only when the left side is null or undefined.

createInitialTraitState builds a fresh TraitState record for a trait. It has the trait name, the initial state as current, null for previous state and last event, and an empty context. The function is exported, so other client files can build the same starting record.

## The state key
Lines: 26-30
A constant named SINGLETON_SCOPE stands in for traits that have no entity id. The key function joins the trait name and the entity id, or the singleton marker, with a double colon. A template literal builds the string, and the nullish coalescing operator supplies the fallback, so one trait can have one state per entity instance and still one state when it is not bound to an entity.

```mermaid
flowchart LR
A[findInitialState] --> B[createInitialTraitState]
B --> C[getState]
D[key] --> C
D --> E[seedState]
```

## The StateBook class
Lines: 31-63
StateBook holds two private readonly maps: traits, keyed by trait name, and states, keyed by the composite key. The constructor takes a readonly array of trait definitions with a default of an empty array, and an optional observer declared as a private readonly parameter property, a TypeScript shorthand that declares and assigns a field in the constructor signature.

getState returns the recorded state if there is one. Otherwise it looks the trait up and builds its initial state, and it returns undefined for a trait not on the page. Returning a union with undefined makes the caller handle the missing case, which the compiler enforces. getAllStates loops over the trait names and collects each singleton-scope state into a new Map.

seedState records the state the kernel reports. It does nothing for an unknown trait. Otherwise it spreads the existing record, or a fresh initial one, into a new object with the new current state and the old current state as previous state. The spread makes a copy, so earlier snapshots are never mutated.

## Rolling back
Lines: 64-71
rollbackState undoes an optimistic commit, meaning a state the client moved to before the server confirmed. It reads the present state, seeds the target state, and when the state really changed it calls the observer's onRollback hook with the trait name, from, to and cause. The calls use optional chaining on both the observer and the method, because the observer and the hook are both optional.

```mermaid
stateDiagram-v2
A --> B : seedState
B --> A : rollbackState
```

The rest of the client host builds a StateBook from the page's traits and the observer a verifier supplies. It seeds the book from kernel responses and reads it during render. The kernel itself is defined elsewhere.
