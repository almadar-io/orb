## What this file is for
Lines: 1-30
This module implements one validation rule, the error code ORB_X_OPERATOR_OPTION_NEWER. It refuses a call that states an operator option which the installed operator table says was introduced in an orb release newer than the one running. The running release is the version the host passed in when the table was discovered.

It sits in the effect folder of the compiler's expression validation phase. The entry point is check_option_release, which is visible only inside the crate through pub(crate). It takes the items of one call form, a slice of SExpression, and a path string used for error locations.

The function opens with a let-else pattern. It matches the first item as an SExpression::String head and asks running_release for the running version, and if either is missing it returns an empty ValidationResult. Let-else binds names on success and forces an early exit on failure, which keeps the happy path unindented. The same shape then looks the operator up with get_operator and filters out operators whose option_since map is empty.

```mermaid
flowchart LR
A[check_option_release] --> B[get_operator]
A --> C[running_release]
A --> D[check_call]
D --> E[release_newer]
```

## Walking one call
Lines: 31-82
check_call takes the operator name, the option_since map from option path to release, the declared params, the call items, the path and the running release. Borrowed references with no lifetimes spelled out are used everywhere, since each reference is only used inside the call and Rust's elision rules fill the lifetimes in.

For every pair in the BTreeMap it asks release_newer whether the introducing release is newer than the running one. unwrap_or(false) turns an undecidable comparison into not newer, so a malformed version never produces an error. Otherwise the option path, such as options/emit/onMessage, is split on the slash. The first segment names a parameter, found by position among the params, and the call item at that position plus one is the argument, because item zero is the head.

The remaining segments are walked through nested objects with a match on SExpression. An Object variant yields its fields map and the key is looked up; any other variant, or a missing key, sets stated to false and breaks. A dynamic argument such as a reference is therefore never judged. When the whole path resolves, the function adds a ValidationError built with ValidationError::error and the OperatorOptionNewer code, and chains with_suggestion to tell the author to upgrade or drop the option. This is the builder pattern: each method takes self and returns it.

```mermaid
stateDiagram-v2
[*] --> Newer : release_newer true
Newer --> Walking : find parameter
Walking --> Stated : all keys found
Walking --> Skipped : key missing
Stated --> [*] : add_error
Skipped --> [*]
```

## The tests
Lines: 84-168
The test module is gated by cfg(test), so it compiles only for cargo test. It builds an EmbeddedOperator from inline JSON with from_json_value and serde_json::json!, then calls check_call directly with chosen running releases, collecting the error messages into a Vec of String through an iterator chain with map and collect.

The tests cover a newer option refused with both releases named, a nested option and the first parameter found by path, control cases where the release equals or exceeds the introducing one, options not stated or not listed, and a dynamic options argument that is not a literal object and so is not judged.

## How the crate uses it
Lines: 168-168
The parent effect module, defined elsewhere, is expected to call check_option_release for each effect call it validates. The ErrorCode, ValidationError and ValidationResult types come from the validation module above this one, reached with super::super. The operator registry and release comparison come from orbital_core_base, so the compiler reads the table instead of baking it in.
