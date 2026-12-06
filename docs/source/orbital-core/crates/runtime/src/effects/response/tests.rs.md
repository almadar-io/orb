## What this file is for
Lines: 1-69

This is the unit test file for the response module, declared there as a child module named tests. Because it is a child, it reaches the parent's items through super and a glob import. Each test is a plain function marked with the test attribute, which the test harness collects and runs.

The first tests check wire round trips with serde_json: a BusEventSource that carries a pending key, a MountSeed that accepts only the lifecycle events INIT, LOAD and $MOUNT, and a TransitionRejection with the effect-failed code. Many tests are paired with a control test, named with a control prefix, that checks the opposite case so a pass cannot come from a test that proves nothing. Helper functions painted and response_of build render effects and a response that holds them.

## Dropping renders and source fields
Lines: 70-137

drop_renders_of is tested to remove only the named trait and slot pair. The test builds a set from a one-element array with into_iter and collect, a way to turn any iterator into the collection type the argument asks for. A control test shows an empty set changes nothing, using Default to build the empty set and comparing clones with assert_eq, which needs PartialEq and Debug.

bus_event_source_fields_are_exactly_the_wire_keys builds a source with every field set, serializes it, sorts the keys and compares them with the constant BUS_EVENT_SOURCE_FIELDS plus two wire-only keys. That keeps the declared list and the struct in step.

```mermaid
flowchart LR
A[painted] --> B[response_of]
B --> C[drop_renders_of]
C --> D[assert kept traits]
```

## Server results and the empty result builder
Lines: 139-254

A test checks that ClientEffectByTrait carries the optional callsite payload and omits it when absent. denied_persist builds a failed ServerEffectResult, and tests check that with_server_effect_results appends the server's results after the local ones and adds nothing when the server list is empty or missing. Struct update syntax, with the dot dot form, overrides a few fields of a helper's result.

empty_result builds a ProcessEventResult with every field spelled out. Its entity fields use SharedEntity::null and the payload sits in an Arc, a shared pointer. Other tests reuse this helper, so each only sets the fields it cares about.

## Hops and released results
Lines: 256-403

The hop tests check that a hop names its fired arm and has no observation without entity recording, that of_outcomes_with false drops the effects but keeps trait, from, to and event, and that an unfired step produces no hop. fired_with_one_effect builds an EffectRun whose effect is an SExpression array holding the strings emit and RASM_PAINT.

The release tests use bulk_value, persist_create and persist_batch to build large effects. They show that a released result no longer holds the row data of a finished persist or the ops of a finished batch, but keeps the fields a later reader needs, such as the executed flag, entity type, operation and id. The let else form with a panic arm unpacks the expected Effect variant. A control test shows a delegated persist keeps its rows because the leg that runs it still needs them.

## Folding outcomes into a response
Lines: 405-537

These tests cover EventResponse::success and error, and from_process_results: states and transitioned are filled, guard_failed is set only for a seed trait that did not execute, and a tolerated no-op for another trait does not poison it. The single outcome path must match the multi outcome path, and emittedEvents always serializes as an empty array.

Further tests show a persist delegated to the host reports no result of its own, while one that failed here is reported. Another feeds a RenderUi effect and an Emit effect and checks that the render becomes a client effect and the emit becomes an emitted event with a source naming the trait.

## Wire codes, requests and delivery records
Lines: 539-704

The remaining tests check the wire format: the BusEventSource trait key, every ServerEffectCode value round tripping and an unknown code being refused, and the kebab-case spelling of ServerEffectKind. EventRequest tests cover trait addressing, locale and its absence. dispatch_options returns a closure with impl Fn, built with move so it owns the JSON, and several tests exercise from_dispatch: empty values are absent, a viewer option is refused, and a record that is not an event request is refused with the reason.

The last tests check DeliveryRecord. A record reads back what its value wrote, shares its payload by pointer instead of copying, checked with Shared::ptr_eq, and an edge test compares from_value with a serde based reader over many shapes, including a null and a list.

The file is only compiled for tests and has no users in the crate. It exercises the response module above it, and the types it names, such as ProcessEventResult and EffectResult, are defined elsewhere.
