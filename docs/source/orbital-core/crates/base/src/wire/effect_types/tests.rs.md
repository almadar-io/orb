## What this file is for
Lines: 1-60
This is the unit test module for effect_types, included from mod.rs under cfg(test). It starts with use for from_json_str and use super::star, so tests can name Effect, SExpression, Value, LogLevel and the private helpers of the parent module. Every test is a plain function marked with the test attribute, and the tests assert with the assert macros or panic on a wrong shape.

Three helper functions keep the tests short. parsed_effect calls parse_effect and unwraps the table lookup with expect. log_of parses a JSON string into an SExpression, then into an Effect, and returns the level and message only for a Log effect, using the question mark operator on an Option inside a function that returns Option. custom_of returns the arguments of a Custom effect and whether it declared emit, panicking with the debug output otherwise.

The first tests are about how options reach a custom operator. One checks that options written beside emit stay as the operator's last argument and that the emit key is removed from them. The control test checks that an emit-only record is dropped from the arguments, and that a separate options record is left where it was. The pairing of a test with a control test is a style this file follows throughout, showing a rule and the case where it does not apply.

The log tests check that a trailing level sets the level, a missing level means Info, a level word alone is the message, and an unknown level makes the whole expression not a Log effect.

```mermaid
flowchart LR
A[JSON text] --> B[SExpression]
B --> C[parse_effect]
C --> D[Effect]
D --> E[Assert]
```

## Routed failures and the client kind check
Lines: 62-160
failed_with parses an effect and wraps it in EffectResult::failed. The next tests check routed_failure, citing a ledger code in a comment. A failure whose effect declares emit.failure gives that event name, for both fetch and persist. The controls cover an emit without a failure route, no emit at all, and a persist without options, all giving None. The edge test checks that a success is never a routed failure. The comparisons use as_deref to turn an Option of String into an Option of string slice so it can be compared with a literal.

test_parse_emit_effect parses an emit and matches on the Effect::Emit variant. client_kind_matches_kinds builds one value of each client variant, collects the kinds they report, checks each is listed in CLIENT_EFFECT_KINDS, and then compares the two lists for equality so a stale entry would fail. It also checks that a Fetch effect reports no client kind. That is the test the comment in effect.rs says keeps the constant in sync with the method.

```mermaid
sequenceDiagram
participant T as Test
participant P as parse_effect
participant R as EffectResult
T->>P: fetch with emit
P->>T: Effect
T->>R: failed
R->>T: routed_failure
```

## Parsing keyed and host effects
Lines: 162-268
These tests check that parse_call_service reads the key option, and that a call-service without options has no key. parse_host_effects_read_their_argument_and_emit covers several parsers. For random-bytes it checks the byte count and the success event. For credential-status and credential-forget it loops over a pair of names and a bool, checking the operator name, the variant and is_known_effect_name. It loops over CredentialAdminOp::ALL, building JSON text with format, checking each op parses to a CredentialAdmin effect, and checking that an op needing a request fails to parse without one. It then covers access-check and credential-connect, each with a control that the request is required. parse_fetch_reads_the_key_option checks a keyed fetch and two unkeyed forms, one with a null key.

## The older-table test
Lines: 270-306
The last test covers a typed error for an operator table that lacks an os operator. Because installing operator data is process-global state, the test runs itself in a child process. A constant holds an environment variable name. If the variable is not set, the test spawns the current test executable with arguments that run only this test, sets the variable, and asserts the child succeeded and reported one pass. That is the parent branch, and it returns.

In the child branch, the test builds a table of every OsOp except GpuDeviceOpen as JSON, using serde_json, and installs it with install_operator_data. It checks that a declared os operator parses, and that gpu/device-open, which the binary knows and the table lacks, returns an Err with the invalid code and a message naming the operator. The test shows why parse_effect returns a Result: a table missing an operator is a typed error and never a panic. The module follows the crate's convention of tests in a tests.rs file next to the code, and other files in the crate do not use it.
