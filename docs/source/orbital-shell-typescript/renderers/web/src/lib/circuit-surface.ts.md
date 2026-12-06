## What this file is for
Lines: 1-25
This TypeScript module in the web renderer describes the circuit a browser client mounts, exactly as the kernel reports it. The header says nothing here reads the program itself: every field comes from kernel answers, which keeps the host from deriving its own picture of the app.

It imports wire types from the core kernel-wire module (PageCircuit, ProgramSurface, TraitSurface), TraitDefinition from core, and KernelInstance from a sibling file. All are type-only imports, so they vanish at compile time and add no runtime dependency.

CircuitSurface is a readonly interface holding a ReadonlyMap from trait name to TraitSurface. NO_CIRCUIT is the empty value. ResolvedCircuit pairs the kernel's PageCircuit with the surface built for it. The readonly modifiers and ReadonlyMap show TypeScript's compile-time immutability: callers can read but not mutate through these types.

## Parsing and program facts
Lines: 26-46
The private generic function parse takes a string and returns JSON.parse of it typed as T. The type parameter is only a claim about the shape; TypeScript does not check it at runtime, so the kernel's wire contract is what makes it safe.

ProgramFacts gathers what the kernel knows about the whole program: a map of traits, a set of every trait name on any page, and a set of entities stored in the browser. programFacts takes a kernel narrowed with Pick to just the contractQuery method, a structural way of asking for the smallest capability needed. It sends a programSurface query as JSON text and builds the maps and sets from the answer. The comment on the type says this is asked once per kernel, since no page changes it.

```mermaid
flowchart LR
A[contractQuery] -->|programSurface| B[parse]
B --> C[ProgramFacts]
C --> D[traits map]
C --> E[browserEntities]
```

## Resolving a page circuit
Lines: 47-65
resolveCircuit asks the kernel's pageCircuit method which traits a page, or a route, mounts. With neither given, the kernel answers for the initial page. It then walks the program's traits and keeps those whose name appears as a key in the circuit's orbitalByTrait record. The result carries both the raw page answer and the filtered surface.

programCircuit is the other path: it asks for the program surface again and returns every trait, for a host that mounts every page. Both functions take Pick types of KernelInstance, so a test can pass a tiny fake with one method.

```mermaid
sequenceDiagram
participant H as Host
participant K as Kernel
H->>K: pageCircuit(page, route)
K->>H: PageCircuit JSON
H->>H: filter by orbitalByTrait
```

## State machine shape and crate use
Lines: 66-75
memoryTraitDefinitions turns a surface into an array of TraitDefinition objects, one per trait, with a state list and an empty transitions list. The initial state is marked with a conditional object spread, a common TypeScript idiom for adding a property only when a condition holds. The comment says a circuit store keeps a trait's initial state from this shape, so it only needs states, not transitions.

Elsewhere in the renderer, the client mount code calls programFacts once and resolveCircuit per page, and passes the surface to stores and renderers. This file defines no behavior of its own beyond reshaping kernel answers.
