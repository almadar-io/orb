## What this file is for
Lines: 1-18
This is the test file for the effects module of the ir code. It starts with the JSON helpers and use super glob, so it can call OirEffect, OirEmitConfig, ClientAction and the other items of the effects module. Each test is a plain function with the test attribute.

The first test checks is_substrate_operator against names in the installed operator table: behavior resolve, program eval, program validate and llm generate are substrate operators, while behavior apply and persist are controls that are not.

## Substrate operators and effect kinds
Lines: 20-81
The second test loops over every operator in the registry. For each it computes whether the table puts it on the program or substrate host with the matches macro, and asserts that is_substrate_operator gives the same answer, with the name in the failure message. It counts the substrate ones with usize from bool, which turns true into one, and asserts that the table has at least one so that the loop is not vacuous. test_effect_kind checks the kind strings of emit, fetch and render-ui effects. test_effect_classification checks that a fetch is ignored on the client and executed on the server, and that a render-ui is executed on the client and returned to it by the server. test_is_client_server_effect covers fetch, navigate and emit, showing that emit runs on both sides.

```mermaid
flowchart LR
A[installed operator table] --> B[host field]
B --> C[is_substrate_operator]
C --> D[assert_eq per operator]
```

## Emit configuration tests
Lines: 83-131
The emit config tests check the serde behavior. A config with success and failure writes only those two keys in camel case, and reads back equal. The watch shape uses onMessage as the key, showing the rename to camel case. A default config is empty and writes an empty object. The event_names iterator returns names in a stable order, success, failure, on_message and cancelled. Struct update syntax with Default fills the other fields in several tests.

## Fetch and call service tests
Lines: 133-263
fetch_with_emit_serializes_field writes a Fetch effect to a serde_json Value and checks the emit object, then reads it back and uses if let with a panic in the else, which is a common way to check an enum variant. fetch_nearest_serializes_only_when_set checks that the nearest field is absent unless set. legacy_fetch_json_without_emit_deserializes shows an older JSON without the emit field still loads, which relies on the default attribute. The keyed call service test checks that a key and a cancelled emit are written and that child_exprs, from the walk file, returns two expressions, while an unkeyed call returns one and writes no key field. The last test checks that cancel_call is a server effect with one child expression and round trips.

The tests cover the effects file and its walk and classification submodules, which are defined in sibling files.
