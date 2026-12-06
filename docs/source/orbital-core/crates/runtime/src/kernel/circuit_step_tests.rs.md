## What this file is for
Lines: 1-43

This is a test module inside the kernel. It checks that one dispatch reports the circuit it ran: the arm that fired, every guard tried, and one status per authored effect. Those reports feed the orb execute steps command and the Step button of the cosmic zoom view.

The use super::star import brings in the kernel module's names, so the tests can write RuntimeKernel, Value and ValueMap without paths. The helper kernel builds a RuntimeKernel for the Server environment with an InMemoryEntityCache cast to a trait object, Arc of dyn EntitySource, which is dynamic dispatch through a reference-counted pointer. It then builds an OrbitalSchema from a serde_json json! literal, turned into the typed schema by from_json_value, and registers it. The Modes trait has two KEY arms whose guards compare the payload key to a letter. The helper key builds an object value with one string field.

## Reporting arms, guards and effects
Lines: 44-79

The first test dispatches KEY with the letter v through process_event. It asserts the step executed, that fired_arm is Some of 1, and that the guards list holds both tried arms: arm 0 failed and arm 1 passed. It also asserts there are two effect runs, one per authored effect, with the compound if counted once, and all are Executed. Collecting a map of pairs into a Vec shows iterator adaptors with turbofish typing.

The control test dispatches the letter x. No guard passes, so nothing executed, fired_arm is None, both guards are still reported and there are no effect runs. A control test pins the negative case next to the positive one.

```mermaid
flowchart LR
A[process event] --> B[guards tried]
B --> C[fired arm]
C --> D[effect runs]
```

## Failing OS operations and routing
Lines: 81-137

failing_os_kernel registers an Opener trait whose arms call os/read-file on a path that does not exist, with or without a routes object naming success and failure events, at top level or nested in an if. played_first runs one event, asserts the first effect run is Failed and converts it with played_effect from the program_machine module, defined elsewhere. The three tests assert that a failure with a route reports routed, whether top level or nested, and one without a route does not. The format string with result in braces in the assert message uses inline formatting of a Debug value.

## Compound effects and nested traces
Lines: 139-206

nested_kernel registers a Runner trait whose RAN arm uses a let with a do containing a set and an emit, and whose IDLE arm uses a let around a when with a false condition. played_nested checks there is exactly one effect run and converts it.

The RAN test checks the let reports status Executed, carries a nested body of one do, and that the do carries a set and an emit. Option as_ref and expect unwrap the nested traces with a message if missing. The IDLE test checks the let and the when are both Skipped and the not-taken branch has an empty nested list rather than none, checked through as_deref and map of slice len. The last lines serialize the played effect with serde_json::to_value and assert that nested is an array on the wire.

## How the crate uses it
Lines: 206-206

This file is compiled only for tests and has no callers. It documents the contract that the execute steps tool and the zoom view rely on: process_event results carry fired_arm, guards and effect_runs, and played_effect turns each run into a tree with nested runs.
