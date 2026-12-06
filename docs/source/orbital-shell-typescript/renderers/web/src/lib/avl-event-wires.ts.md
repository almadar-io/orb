## What this file is for
Lines: 1-8
This file answers which trait hears which event, for the AVL diagrams. The header says the answer is decided by the kernel's own listens source rule, in the orbital-core crate's event_wires, so a drawn wire is a delivery the running app makes and never a coincidence of names. The renderer does not compute it itself.

It imports kernelEvaluator, the EventWire type and OrbitalSchema from core. The alias TraitEventWire is a local name for EventWire. The kernel is Rust code reached through core's evaluator object, so this file only asks and caches.

## The cache
Lines: 10-10
wiresBySchema is a WeakMap from a schema object to its wires. A WeakMap holds its keys weakly: when a schema object is no longer referenced anywhere else, its entry can be collected, so the cache never keeps old schemas alive. A WeakMap key must be an object, which a schema is.

## The function
Lines: 12-19
traitEventWires takes a schema. It looks it up in the cache and returns the cached array if found. Otherwise it calls kernelEvaluator().eventWires(schema), stores the result and returns it. As the comment says, each wire is an emitter to listener delivery between two different traits, in schema order, and the kernel is asked once per schema object. Cache identity is by object, so a schema that is rebuilt as a new object asks the kernel again.

```mermaid
sequenceDiagram
Caller->>traitEventWires: schema
traitEventWires->>WeakMap: lookup
traitEventWires->>Kernel: eventWires
Kernel->>traitEventWires: wires
traitEventWires->>Caller: wires
```

## How the crate uses it
Lines: 19-19
The AVL views call this function to draw wires between traits. The rule for what counts as a wire is defined in the Rust kernel, not here.
