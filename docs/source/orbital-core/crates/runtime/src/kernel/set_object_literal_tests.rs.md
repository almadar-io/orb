## What this file is for
Lines: 1-45
This test module checks how the set effect treats an object literal: the members are evaluated, and a literal with no computed member is stored as written. It is compiled only in tests, in the kernel module.

row takes one effect as a serde_json value and builds a one-orbital schema around it, with a trait Holder whose single transition GO runs that effect. It registers the schema in a RuntimeKernel, dispatches GO with a payload holding data with an id and a number, and returns the entity row from the Holder outcome. Passing the effect in as a parameter lets each test state only what differs. prof extracts the stored prof field with and_then and expect.

## Computed members and controls
Lines: 47-79
The first test sets prof to an object whose members call object/get on the payload, build a label with str/concat, and nest another object. It asserts the stored value is the evaluated object. The control stores a literal with fixed values and a list, and expects the same text back. Another control uses a bare binding string as a member and expects it to resolve. These tests compare Value with assert_eq, which works since Value implements PartialEq and Debug.

```mermaid
flowchart LR
A[set effect] --> B[object literal]
B -->|computed members| C[evaluate each]
B -->|no computed member| D[store as written]
```

## Bare bindings and strings
Lines: 81-124
A comment names gap G-ORBITAL-CORE-019: an unresolved bare binding reads as null, as every other read does. The test sets prof to the string @payload.status, which the payload lacks, and expects Value::Null, not the text. The control with a resolved binding stores the number 3. The edge tests show text after a binding interpolates it, so the result is abc done, and that a plain string with no binding is stored unchanged.

These tests protect the evaluator's binding rules for set effects. Other kernel code runs the effects; this file only observes the results.
