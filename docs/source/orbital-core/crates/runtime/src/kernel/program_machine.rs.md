## What this file is for
Lines: 1-15
This file defines the data types that carry a program's state machine and the result of playing one step. The doc comment names two of them: MachineRow, which the std-machine atom reads, and PlayedStep, which the program/step operation answers with. Both are also named as program types in the @almadar/core package. Nearly everything here is a plain data struct or enum that derives Serialize and Deserialize from serde, so the same types become JSON on the wire.

The imports pull the evaluator trace type EvalStepWire, the effect run types, the proposition judge from the sibling propositions module, pending ask and collapsed types from step_replay, and the TraitDefinition and SExpression schema types.

## Machine rows and guard verdicts
Lines: 16-73
PayloadSlot describes one declared payload field: name, type, required, an optional closed value set and an optional entity. The attribute serde(rename = type) maps the Rust field field_type to the JSON key type, because type is a reserved word in Rust. skip_serializing_if with Option::is_none drops absent options from the output, and default lets them be missing on input. The cfg_attr lines add TypeScript export derives only for tests with the ts-export feature.

MachineRow is one transition: orbital, trait, from, event, to, whether it is guarded, and a Vec of payload slots. GuardVerdict is a Copy enum with Pass, Fail and Unguarded; rename_all lowercase gives pass and fail, and the Unguarded variant is renamed to none for the wire. PlayedEffectStatus and PlayedState are similar small types.

```mermaid
classDiagram
MachineRow --> PayloadSlot : payload
PlayedStep --> PlayedResult : result
PlayedResult --> PlayedState : state
PlayedResult --> GuardVerdict : guard
```

## Effects, ensures and guards played
Lines: 75-203
PlayedEffect records an effect type, its arguments, status, an optional error, a typed failure code, whether the failure was routed, nested effects for compound forms, and a cost. Nested is Option<Vec<PlayedEffect>>, a recursive type, which Rust allows because Vec stores its items on the heap. EnsuresVerdict is Held, Broken or Inconclusive, and a doc comment says inconclusive is never a pass. PropositionBindings holds the entity, the entity before and the payload a broken proposition ran under. PlayedEnsures holds the proposition expression, its verdict, a reason and a counterexample. PlayedEmit and PlayedGuard record emitted events and tried guards, the latter with an evaluation trace.

PlayedResult is the circuit one played request ran. It holds the trait, event, whether a transition fired, the guard verdict, the arm that fired, state before and after, effects, emitted events, guards, ensures, optional rendered slots, a failure, the row after, pending asks, outcomes, collapsed deliveries and a cost. serde rename_all camelCase maps snake case fields to camel case JSON.

## Rendering types
Lines: 205-320
PlayedOutcome records one trait the cascade moved. RenderedSlot describes a slot a trait's render-ui filled, with the source trait, owner entity, nodes in pre-order, and optional props and fault. SlotFault carries a typed rejection code and an error. RenderedNode describes one pattern: whether its type is dynamic, supported by the renderer, or a stub, plus an EntityBinding and the trait references among its children.

EntityBindingKind is an enum with seven variants, serialised in kebab case, from None and Absent through Inline and Named to the two unresolved kinds. Each variant has a doc comment stating what the entity resolved to. EntityBinding and TraitRef are small structs that complete the picture.

## Requests and seeds
Lines: 321-392
StepSeeds holds what a request seeds before its event runs: an entity, config, a clock value, a settle time, a viewer and credentials. The viewer is Option<Option<Map>>, which separates absent from explicit null; the helper present_or_null is a custom deserialize_with function generic over a lifetime and a type, with trait bounds in a where clause, that wraps any present value in Some so a null becomes Some(None). PlayRequest holds the target and an event payload with a default from the function empty_payload; the attribute serde(flatten) pulls StepSeeds fields into the same JSON object. PlayedStep echoes the request and carries the PlayedResult.

## Judging ensures and the tests
Lines: 393-648
judge_each_proposition maps over a slice of expressions and judges each alone through judge_propositions, defined in the propositions module, so every outcome is reported and not only the first. It matches the verdict into a tuple of verdict, reason and counterexample. played_ensures picks the fired arm's ensures with nth, or every matching arm's ensures when none fired, using an iterator that is advanced and then consumed. played_effect converts an EffectRun into a PlayedEffect; a slice pattern with a binding, [String(head), args @ ..], splits the head from the arguments of an effect expression, and nested runs recurse through map(played_effect).

The tests round trip a played step through JSON, check each ensures verdict with counterexamples and unfired inconclusive results, and check that a failed effect is marked routed only when it declares a failure event. The kernel's play and step code, defined elsewhere, fills these types.
