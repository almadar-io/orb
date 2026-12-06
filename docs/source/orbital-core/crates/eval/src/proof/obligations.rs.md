## What this file is for
Lines: 1-44
This file turns the specification propositions of a program into proof obligations, and it is the root module of an obligations directory. The long module comment explains the design. A row invariant of an entity is owed at every write of that entity. A state invariant is owed on every transition that lands in that state, and on mount if the state is initial. Effects run in order, so each effect list is executed symbolically, splitting on if and when. An obligation the model over-approximates is marked inexact, so its counterexample is never reported as a violation.

The imports bring in the formula types Sort, VarInfo and Vars, many schema types from orbital_core_base, and BTreeMap and BTreeSet. The cfg attribute adds the std prelude for builds without the std feature.

Then a block of pub const values names special roots the prover uses: ROW for the old row an update merges into, INIT for the row a trait is bound to on mount, OTHER, FETCHED, WRITTEN, UNKNOWN_TARGET, and UNRESOLVED, which is the head given to a value the prover cannot model. The evaluator has no such operator, so confirmation never accepts a counterexample that depends on one. MAX_PATHS caps the effect paths at 64.

## Propositions and obligations as types
Lines: 46-85
Proposition is an enum with three variants. Row names an entity and an expression. State names a trait, a state and an expression. Transition names a trait, a source state, an event, a target state and an ensures expression. Each holds an SExpression, the tree form of a guard. The derive of PartialEq lets the code remove duplicates.

Obligation is a struct that gathers what the solver needs: the proposition, a site description, the assumptions, the goal, the variables, an optional inexact reason, an optional unbuildable reason, and a list of evaluated set values. Option fields let one struct describe both normal and degraded cases.

## Collecting propositions
Lines: 87-187
propositions returns each proposition once. It defines a closure named add that mutably borrows the output vector and pushes only when the vector does not already contain the value, which is how duplicates of structurally equal propositions are dropped.

For each orbital, it first reads the expects declarations and keeps only strict ones with a filter over flatten. It matches the ExpectDeclaration enum with nested patterns that bind the optional invariants, holds and ensures only when they are present. Then, for orbitals that are not specs, it reads invariants from inline entity definitions through a let if on EntityRef::Inline, state holds from each state, and ensures from each transition for every source state, using the let-else form to skip traits that are not inline.

```mermaid
flowchart LR
A[OrbitalSchema] --> B[expects]
A --> C[entity invariants]
A --> D[trait states]
B --> E[propositions]
C --> E
D --> E
```

## Building obligations per proposition
Lines: 189-276
obligations first collects the propositions and creates a Program, defined in the program submodule. For each proposition it matches on the variant and calls the matching method: row_obligations, state_obligations or transition_obligations, each pushing into the shared output vector.

For a row proposition it gathers every invariant of the same entity with filter_map and a match guard. For a state proposition it defines two closures, row_invariants and state_holds, which look up the known facts, and passes them in a Known struct of two borrowed closures. Passing closures by reference as trait objects lets the callee ask questions without owning the data. For a transition it collects the holds of its source state, since the transition may assume them.

## Submodules and re-exports
Lines: 278-286
The file ends by importing witness and declaring three private submodules, program, exec and helpers, which sit in the obligations directory. It glob-imports them for use here, and re-exports three helper functions, field_sort, subst_fields and unresolved, publicly. The rest of the proof module calls obligations and reads the Obligation fields. The code in the three submodules is described in their own files.

```mermaid
flowchart LR
A[obligations] --> B[program]
A --> C[exec]
A --> D[helpers]
B --> E[Obligation list]
```
