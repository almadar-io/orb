## What this file is for
Lines: 1-3
This is the unit test module of the language registry in the base crate of orbital-core. The registry reads operator, pattern, service and sigil tables from the installed core package and answers questions about them. The tests here pin down what those tables must contain and how the typed accessors behave. The file begins with use super glob, which brings every name of the parent module into scope, the usual way a test module in Rust reaches private items.

Each test is a plain function marked with the test attribute. The harness runs them in parallel threads and counts a panic as a failure.

## Spelling and service shape tests
Lines: 4-151
The first two tests check lolo_spelling and response_shape_fields. They assert that a TypeScript union of string literals becomes the lolo form, that a list type becomes bracket form, and that odd inputs are left as written. Several assertions carry a message starting with control. A control is a case that should not match, which proves the check is not trivially true. The calls to set_value_type_compatible, from another module, confirm the spelling is accepted as a string value and rejected as a number.

shaped_registry is a helper that parses an inline JSON string with raw string literals, so quotes need no escaping. The following tests use it to show that a response shape is returned sorted and typed, and that an empty shape, a missing shape, an unknown action and an unknown service all give None. The catalog test builds a Vec of tuples with borrowed string slices and compares it to the expected value, showing that assert_eq works on any type that implements Debug and PartialEq.

```mermaid
flowchart LR
A[lolo_spelling] --> B[response_shape_fields]
B --> C[ServiceRegistryData]
C --> D[response_shape]
```

## Operator, category and pattern tests
Lines: 153-227
The first test here guards the mobile shells. It loads the operator JSON, loops over the categories and collects any that target android, ios or similar names. It then asserts the list is empty and prints the offenders in the failure message. Collecting into a Vec first and asserting after gives a complete report rather than stopping at the first problem.

The next tests are smoke tests: is_known_operator and is_known_pattern must accept real names and reject made-up ones, and categories and get_pattern return typed records. The tests about patterns being parsed once use std ptr eq, which compares addresses, to prove repeated calls hand back the same cached reference rather than a fresh copy. The final test in this group checks that every pattern in the raw JSON survived the typed parse, comparing counts and keys.

## Host effects and grants
Lines: 229-375
These tests check how operators are classified by where they run. program_host_effects must equal the set of operators whose host field is program in the table, and os_host_effects must list the operating system calls. The BTreeSet type keeps its items sorted, so comparison is stable. takes_emit_options must be true for effects that accept an emit options object and false for others.

A test loops over every operator and asserts that a grant is declared exactly when the host is os, kv or kernel. The matches macro tests a value against a pattern with alternatives. The format number test uses let else to destructure a nested enum, and panics if the shape is wrong. The last test in the group inspects closed_call_effects, the integer range of random-bytes, its option keys and the request fields of the credential operators, in each case with a control assertion for a neighbouring operator.

```mermaid
flowchart LR
A[operators table] --> B[host field]
B --> C[program effects]
B --> D[os effects]
A --> E[closed_call]
```

## Retired operators, sigils and the missing table
Lines: 377-450
One test asserts the redis operator no longer exists. Another checks sigil rules: the guard context allows payload, the tick context does not, an unknown context gives None, and known_contexts equals a set of three names collected from an array through into_iter.

The final test shows how to test a failure that depends on process environment. When the child marker variable is absent, the test runs in its normal mode, confirms the table loads, then starts the same test binary as a child process with HOME and the working directory pointed at an empty temporary folder, with the marker set. The child takes the second path: lookup_operator must return an error carrying the not installed code, and the related try functions in other modules must return that same error. The parent checks the child exit status and output. Spawning a child is needed because the installed table is cached once per process, so a single process cannot be both installed and not installed.

This file is only compiled for tests. It uses the registry module and the language data, os and grants modules defined elsewhere.
