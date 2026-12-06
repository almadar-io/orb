## What this file is for
Lines: 1-37
This file computes, for every event name in a program, the payload fields that every producer of that event is certain to set. The module comment gives the key case: an event delivered only by failure slots of persist or fetch carries the fields the slot contract marks required, even when the trait restates the event loosely. The contract itself lives in another module, and this pass only intersects what the producers guarantee and gives up on any event that something outside the effect slots can deliver.

The imports bring in HashMap and HashSet, schema types, the fired events collector and the produced_failure_payload function from produced_shape. A thread_local static counter named RUNS exists only under cfg(test), which lets a test count how many times the analysis ran. The Producers struct holds two collections: slot_fields maps an event to an optional set of field names, and unguaranteed holds events that something unknown can deliver. Its narrow method uses the entry API with and_modify and or_insert, so the first producer sets the field set and each later producer shrinks it with retain. Using Option as the value lets a slot say it holds nothing yet.

## The fixed point entry
Lines: 39-88
guaranteed_payload_fields is the one crate visible function. It returns a map from event name to a set of field names. If any trait in the schema is not inline it returns an empty map, because an unresolved reference cannot be analysed. It then builds a declared map keyed by trait dot event with the fields each emit marks required, using flat_map and a move closure so the inner iterator owns the trait name reference.

The main loop is a fixed point. It starts with an empty known map, calls one_round with the previous answer, and returns when the new answer equals the old one. A field filled from a guaranteed field becomes guaranteed in a later round, and each round only adds, so the loop ends. HashMap implements equality, so the next equals known comparison works directly.

```mermaid
flowchart LR
A[guaranteed_payload_fields] --> B[declared map]
A --> C[collect_schema_fired_events]
A --> D[one_round]
D --> A
```

## One round of producers
Lines: 90-197
Scope is a small struct with a lifetime parameter that carries the triggering event and the fields known so far. Its sets method says whether a payload value is certainly present: a set literal, or a payload reference to a field the triggering event guarantees. The matches macro with a guard and is_some_and keeps this to one expression.

one_round builds a fresh Producers value and walks the program. An orbital level listen marks its trigger unguaranteed. A trait listen that renames an event or maps its payload is a route. The emitter is found by the listen source, using a match on an enum with an or pattern, and an emitter the program does not hold guarantees nothing. Without a mapping the route narrows to the fields the emitter requires, and with a mapping it keeps only the keys whose values the source guarantees. Transitions, ticks and config defaults are then walked with walk. The final chain drops events that anything unguaranteed or any control can deliver and removes empty sets.

```mermaid
sequenceDiagram
participant R as one_round
participant P as Producers
participant W as walk
R->>P: narrow or unguaranteed for each route
R->>W: each effect with a Scope
W->>P: narrow for emit and failure slots
P-->>R: slot_fields
```

## Walking effects
Lines: 199-291
walk is recursive over an SExpression. For an object it walks every value. For an array it reads the operator name and matches on a tuple of the operator and the next two items. An emit form narrows its event to the keys of a literal payload that the scope says are set, or to an empty set when the payload is not a literal. A program dispatch to the calling trait marks its event unguaranteed.

For any operator it scans the options objects for an emit block. A failure route takes the required fields of the shape from produced_failure_payload, and any other route key marks its event unguaranteed. A table fault is treated as unguaranteed, and the comment says another check reports that fault on the same call.

is_set_literal says a value is certainly not null: a string without an at sign, a number, a boolean, or a call to an operator the registry says is neither failable nor side effecting and does not answer null. answers_null recurses over an operator type reference with a match on tagged variants, using an or pattern import alias for readability.

## Tests that run the whole validator
Lines: 293-444
The tests build programs from JSON text with from_json_str and run validate_comprehensive_without_services, then count the OperatorNullOperand errors. null_operands, emitter, routed and forwarded are the fixtures. A trait reads an error field of a failure event: a field every failure producer guarantees is present, while code stays optional because the failure contract leaves it optional.

Further tests show that an explicit emit without the field keeps it optional, one that sets it keeps the guarantee, and a failure event published as external does not count as a producer. An emit of a call that cannot answer null keeps the guarantee while a failable operator does not.

## Routes, forwarding and run counts
Lines: 445-576
These tests cover routes. A mapped route carries a field copied from a required source field, an emit forwarding a guaranteed payload field keeps the guarantee, and a route names its emitter by source, so a listen with no source guarantees nothing. Each has a control with the field made optional that must report one error.

consumers builds a program with a chosen number of listening traits. runs_while resets the RUNS counter, runs a closure passed as impl FnOnce, and reads the counter. The test shows the whole program analysis runs once per pass and not once per trait, and a program with no optional payload fields never runs it. A last control shows that emitting a binding does not guarantee the field.

In the rest of the crate this function is called by the effect validation and shape recording code, which use its map to treat a payload field as certainly present.
