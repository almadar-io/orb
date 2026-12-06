## What this file is for
Lines: 1-106

This module checks an OirModule for correctness before code generation. It reports problems as data instead of failing at the first one, so a caller sees every problem at once. It sits in orbital-core under program and ir, and works only on the IR types, so it does not depend on the compiler. Deeper checks live elsewhere: the comments say duplicate fields, relation targets and page paths are handled by std lints, and binding checks by the compiler.

ValidationError holds a path, a message and a severity. It has two constructors, error and warning, that take impl Into of String so callers can pass string slices. ValidationSeverity is a Copy enum with Warning and Error, and both types implement Display by hand so a message prints as severity, path and text.

ValidationResult wraps a Vec of errors and derives Default. Its methods add_error, merge, is_valid, has_warnings, error_count and warning_count use iterator adapters: any and filter with count over the severity. is_valid is true when there is no Error, so warnings do not fail validation.

```mermaid
flowchart LR
A[validate] --> B[OirValidator]
B --> C[ValidationResult]
C --> D[ValidationError]
D --> E[ValidationSeverity]
```

## OirValidator and validate
Lines: 108-156

OirValidator is a struct with a lifetime parameter a, because it holds a shared reference to the module it checks. It also stores two HashSets of names built in new: entity names, which include entities the module only expects, and trait names. Building the sets once avoids repeated scans.

validate creates a result, calls validate_module, then loops over entities, traits and pages, passing a mutable reference to the result into each step. Passing the accumulator by mutable borrow is the usual Rust way to collect results without allocating many small vectors.

## Module-level checks
Lines: 158-256

validate_module checks that name and version are not empty. It then checks duplicate entity names, with two exemptions explained in the comments: runtime entities are skipped, and persistent entities that are identical clones of one atom imported into several orbitals are allowed. It groups entities in a HashMap of name to Vec of references using the entry and or_default calls, and compares the collection, persistence and field name set of each group member with the first. The field name set is a BTreeSet, so the comparison ignores order. Only differing duplicates are an error.

Duplicate trait names and page names are found with a HashSet and its insert method, which returns false if the value was already there. seen.clear reuses the set.

## Entities, traits and state machines
Lines: 258-353

validate_entity only checks that the name is not empty. validate_trait checks the name, that a linked entity exists in the name set, runs the state machine and transition checks, and then checks listeners. A listener with a source orbital is skipped, because a sibling orbital's trait is not in this orbital's set, and the comment points to a later pass. validate_state_machine requires at least one state, exactly one initial state, and no duplicate state names, returning early with the return keyword when there are no states.

## Transitions, expressions and effects
Lines: 355-533

validate_transition builds the path string and the set of state names, then matches on OirTransitionFrom to check each source state. It checks the target state and the event, and validates the guard and each effect as expressions. validate_expression collects the bindings in an expression and calls validate_binding for each, and checks a nested effect.

validate_binding takes underscore-prefixed unused parameters and only holds a match with one arm for each binding root, each commented with where the real check happens. This is a deliberate no-op: exhaustive matching forces a decision when a new root is added. validate_effect checks that the entity named by Fetch, Persist, PersistBatch and Spawn exists, with a wildcard arm for all other effects.

## Pages, the validate function and tests
Lines: 535-689

validate_page checks that name and path are present, that trait bindings and entity bindings name known items, and that section ids are unique. The free function validate builds an OirValidator and runs it.

The tests module builds a valid module in create_test_module, then mutates it: a duplicate entity, a missing initial state, a bad transition target and a missing linked entity each produce the expected error, found with any over the messages. One test confirms the OIR layer no longer reports duplicate fields, which the lints handle.

How the crate uses it: the compiler runs validate over a module before code generation and reads is_valid and the error list.
