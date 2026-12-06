## What this file is for
Lines: 1-38
This file validates event payloads at the API boundary, using the kernel's declared-shape checker. An event may declare payload fields with types, and a caller who sends a payload that does not fit gets a list of failures. The imports bring shape types from orbital_core_base::ir::types and an evaluator helper, misfit_detail_of_shape, from orbital_core_eval.

PayloadFailure is a public struct with the event, the field path, a reason and the expected type, deriving Debug, Clone, PartialEq and Eq. PayloadFailureReason is a Copy enum with Missing, Null, WrongType and NoShape, and a private as_str that matches on self.

## Entry points
Lines: 39-62
validate_event_payload takes the event name, a borrowed payload and a slice of PayloadField, and returns a Vec of failures, empty when the payload is valid or the event declares nothing. It delegates to validate_event_payload_with_types, which takes a map of named types, and that delegates to validate_event_payload_with_context with two closures: one resolves a type name from the map, the other says there are no entity rows. The closures are passed as &dyn Fn, a borrowed trait object, so one non-generic function serves all callers.

## Shaping the declared type
Lines: 63-109
rows_inlined takes an OirType by value and returns it with each entity row replaced by that entity's row shape, recursing through arrays and optionals. It uses a match on the enum with a catch-all arm, and boxes are unwrapped with the star operator. missing_is_null rewrites record members: in a payload a member declared without the bang mark may be missing or null, so absent and null are one thing, EXEC-EVAL-9. Members declared with a bang keep their type. A local closure called members rebuilds a list of OirField values, cloning each and making it mutable with the mut pattern.

```mermaid
flowchart LR
A[PayloadField] --> B[payload_field_shape]
B --> C[missing_is_null]
C --> D[rows_inlined]
D --> E[DeclaredShape]
```

## The checking loop
Lines: 110-168
validate_event_payload_with_context walks each declared field. A closure called fail builds a PayloadFailure for the field, capturing event and field by reference. It looks up the field in the payload object. If it is absent, a failure is added only when the field is required. A null for an optional field is accepted by a match guard. Otherwise it computes the declared shape through a chain of map and and_then calls, each returning a Result, which short-circuits on the first Err. A field whose type has no shape becomes a NoShape failure with the error text as the expected type, and the loop continues.

Then misfit_detail_of_shape compares the value to the shape. The reason is derived from the actual kind: absent, null or wrong type. The found path is appended to the field name, so a nested failure reads like rows[0].count.

## Formatting and tests
Lines: 169-402
format_payload_failures returns an empty string for no failures, otherwise one message that names the first event and lists each failure as field, reason and expected type, joined with semicolons; it is the API response's error text. let else is used for the early return.

The tests build fields from JSON and cover missing required fields, the object type as a container, a bare array with no shape, scalar types, closed literal values, map members, nested array records reported at their path, bang and non-bang members, the type named at each path, instants that require zoned ISO text, and the error text. The function is called from the server's request handling, defined elsewhere.
