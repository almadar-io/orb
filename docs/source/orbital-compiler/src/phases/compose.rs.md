## What this file is for
Lines: 1-60
This is the compose phase of the compiler. It runs between inline and resolve and replaces calls such as behavior/compose, behavior/wire, behavior/detect-layout and behavior/pipe, which can appear inside a program, with their computed values. The real algorithms live in the composition module of this crate; this file is a thin orchestrator that walks the schema and dispatches.

ComposeConfig is a small struct with one public bool, skip_compose, and derives Debug, Clone and Default. Derive macros generate trait implementations from the struct fields, and Default gives false for the bool. The public entry point compose_schema takes a mutable reference to the OrbitalSchema, which is a borrow that lets the function edit the schema in place without owning it. It returns early when skip_compose is set, and otherwise calls compose_orbital for each orbital, using the question mark operator to pass any ComposeError up.

## Walking orbitals, traits and effects
Lines: 61-139
The walker functions step down the schema: compose_orbital goes over the traits of an orbital, compose_trait handles the state machine and the ticks, compose_state_machine goes over transitions, and compose_transition and compose_tick hand their effect lists to compose_effects. Only TraitReference::Inline traits are visited, matched with if let, and each is opened with Arc::make_mut. Arc is a shared pointer, and make_mut gives a mutable reference, cloning the data first only if another owner shares it (clone on write).

The state machine is edited through an edit method that takes a closure. The closure captures the outer variable composed mutably and stores its result there, so the error can be checked after the call.

resolve_in_place is the recursive core. It matches on the SExpression enum, which is the schema's expression type: for the Array and Object variants it recurses into the children first, so nested compositions resolve inside out, and the wildcard arm ignores other variants. Then it asks try_resolve_behavior_call whether the node itself is a call, and if so overwrites the node through the mutable reference.

```mermaid
flowchart LR
A[compose_schema] --> B[compose_orbital]
B --> C[compose_trait]
C --> D[compose_effects]
D --> E[resolve_in_place]
E --> F[try_resolve_behavior_call]
```

## Dispatching behavior calls
Lines: 141-230
try_resolve_behavior_call checks that the expression is a non-empty array whose first element is a string, then matches that string against four operator names. It returns Result of Option of SExpression: None means this is not a behavior call, Some carries the replacement, and Err carries a failure. Nesting Option inside Result separates no match from a real error.

resolve_compose reads the first argument, turns it to JSON with sexpr_to_json, deserializes it into ComposeBehaviorsInput, runs compose_behaviors and converts the resulting schema back. A missing argument becomes ComposeError::MissingArgument through ok_or_else, which builds the error lazily. resolve_wire builds a ComposeBehaviorsInput with a placeholder app name and only the wiring set, runs it through compose_behaviors, and keeps just the orbitals array of the result. resolve_detect_layout reads an optional second argument as event wiring, treating JSON null as none, and calls detect_layout_strategy_from_values; its result is serialized with serde_json::to_value. pipe is handled by pipe_behaviors in the composition module.

```mermaid
sequenceDiagram
participant R as resolve_in_place
participant T as try_resolve
participant C as composition
R->>T: expression
T->>C: behavior call arguments
C-->>T: resolved value
T-->>R: Some replacement
```

## The JSON bridge and the tests
Lines: 232-401
json_to_sexpr converts a serde_json Value into an SExpression with from_json_value and falls back to SExpression::Null on failure. The conversions in the dispatch functions use the question mark operator, which works because ComposeError can be built from the underlying errors.

The tests module is compiled only under cfg(test). Five tests load a fixture input and a golden JSON file from the test-schemas directory, found through the CARGO_MANIFEST_DIR environment variable at compile time, run compose_behaviors, and compare pretty-printed output. Two more tests build an empty OrbitalSchema by listing every field and check that compose_schema succeeds, once with skip_compose set and once with the default.

## How the rest of the crate uses it
Lines: 401-401
compose_schema and ComposeConfig are re-exported from the crate root through the phases module. The compile functions elsewhere call this phase after inline and before resolve. The composition module, sexpr_to_json and the schema types are defined elsewhere.
