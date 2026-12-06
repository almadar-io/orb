## What this file is for
Lines: 1-17

This file defines one interface, EventWiringEntry, in the builders folder of the TypeScript core package. The header says it is a single event wiring entry that connects two traits across orbitals, the plan's wiring, and that applying a wiring is the Rust composer's job, run by the orb compose command. So the file only describes data, and it holds no behavior.

The interface has four string fields. The from field is a source trait name or orbital name. The event field is the event name in upper snake case. The to field is the target trait or orbital name. The triggers field is the event to trigger on the listener side.

An interface in TypeScript describes the shape of an object structurally, so any object with those four string fields satisfies it. It is erased at compile time and exists only for checking.

```mermaid
flowchart LR
A[from] -->|event| B[to]
B -->|triggers| C[listener event]
```

## How the crate uses it
Lines: 17-17

The builders index re-exports the type, and the builders module does too, so other code can build a plan's wiring list. The code that applies the wiring is the Rust composer, which is not in this file.
