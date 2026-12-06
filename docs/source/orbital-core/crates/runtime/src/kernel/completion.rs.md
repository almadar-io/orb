## What this file is for
Lines: 1-53

This module builds the completion events that a persist, fetch, keyed call or substrate effect fires when it finishes. An effect can declare an emit with a success route and a failure route; this file turns an EffectResult into the Emit effect carrying the right event and payload. It sits in the kernel module and starts with use super::star.

persist_run returns the consecutive top-level plain persist effects from a start index, called a write run. It slices with the range syntax, stops at the first expression whose operator is not persist without parsing it, and uses a pattern with an at-binding, effect at Effect::Persist, to move the matched value into the run. The return type is a Result with LanguageDataError, so the question mark passes parse errors up.

is_thrown_failure decides whether a failed effect is one the JS executor throws. It matches on the effect enum, treats a set, navigate, emit and render as thrown, and treats call-service, os, credential and other operators as thrown only when they have no declared failure route. A local closure named routed checks that.

```mermaid
flowchart LR
A[effect result] --> B[thrown failure]
A --> C[completion emit]
C --> D[emit effect]
```

## Keyed calls and keys
Lines: 55-126

keyed_call_completion_emit matches on a tuple of an optional CallVerdict and the effect outcome. A deferred verdict fires nothing, a cancelled one emits the cancelled route with the key, and executed or failed outcomes emit success or failure payloads. The question mark on an Option makes the function return None when a route is not declared. echo_key, with_key and custom_key add the call key beside a record payload, and leave a payload that is not a record alone. with_key matches on a tuple and mutates the object map in place.

## Substrate, fetch and persist completions
Lines: 128-277

substrate_completion_emit builds a result payload for success and an error payload for failure, with the key added. substrate_failure_payload adds a kind when the first typed issue names one. error_payload always includes error and optionally errors, and failure_payload_with_code adds a code only when the store coded it, so absent values are omitted instead of null.

fetch_completion_emit builds a data payload, where a by-id hit unwraps the single row, plus totalCount when known. persist_completion_emit adds index and completedCount for a failed batch, builds an id and deleted payload for a delete, and otherwise carries the stored row. A successful persist envelope is marked through as_persist_success. All of these return None for a delegated, no-op or host-asked outcome, since the leg or host that runs it fires the completion.

## Tests and how the crate uses this file
Lines: 279-427

Two cfg test modules close the file. absent_not_null_tests walks payloads recursively with assert_no_null, which panics if any field is Null, checks a no-host failure carries kind unavailable, and checks a persist failure without a message still delivers an empty error. persist_run_tests checks a run stops at the first other effect and is empty when it starts at another effect.

The effect executor and the kernel's step processing call these functions to produce the emits that deliver completions, and completion_route.rs and other kernel files use is_thrown_failure.
