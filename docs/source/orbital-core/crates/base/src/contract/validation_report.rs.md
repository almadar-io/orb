## What this file is for
Lines: 1-22
This module defines the JSON report that orb validate with the json flag prints, and that the program/validate operator returns when asked for a report. It sits in the contract part of the base crate of orbital-core. The TypeScript package reads a generated mirror of these types, so the shapes here are the contract between the Rust validator and its consumers.

The top type is ValidationJsonOutput, a struct with success and valid booleans plus optional lists of errors and warnings and optional stats. Several attributes shape it. The cfg_attr line adds the ts_rs derive only when the ts-export feature is on, which generates TypeScript types. The derive line asks for Debug, Clone, PartialEq, Serialize and Deserialize, the last two from serde. The serde attribute rename_all camelCase renames every field on the wire. Each optional field has default and skip_serializing_if with Option::is_none, so a missing key reads back as None and None is never printed.

## Errors and warnings
Lines: 23-93
ValidationJsonError carries a code, a path and a message, then optional help fields such as suggestion, fix_guidance, expected_shape and valid_values, optional position fields, an approximate flag, a needs_install flag and optional entity and field names. The approximate flag uses skip_serializing_if with std::ops::Not::not, a function that is true for false, so the flag is omitted when it is false. ValidationJsonWarning is a smaller version with the same position fields.

SourcePosition is a plain Copy struct with 1-based line and column, an end line and end column just past the last character, and an approximate flag meaning the span belongs to the enclosing construct and not the offending token. A report prints it as flat fields of its error or warning, not as a nested object.

```mermaid
classDiagram
ValidationJsonOutput --> ValidationJsonError : errors
ValidationJsonOutput --> ValidationJsonWarning : warnings
ValidationJsonOutput --> ValidationStats : stats
ValidationJsonError --> SourcePosition : placed
```

## The placed macro and the stats
Lines: 95-133
placed is a declarative macro made with macro_rules. It takes a type identifier and expands to an impl block with two methods. placed takes self by value and a position option, sets the flat line, column, end line, end column and approximate fields, and returns self, which is a builder style. position goes back the other way and returns a SourcePosition only when all four numbers are present, using the question mark operator on Options to return None at the first missing one. The macro is invoked for both the error and the warning, so the code is written once.

ValidationStats is a Copy struct of counts: orbitals, entities, traits and pages.

```mermaid
flowchart LR
A[placed macro] --> B[ValidationJsonError]
A --> C[ValidationJsonWarning]
B --> D[SourcePosition]
C --> D
```

## Tests and how the crate uses it
Lines: 135-191
A helper error builds a blank error. The first test places an error, serializes it, and checks that the position is flat and that it reads back to the same SourcePosition. The second test checks that an unplaced error prints no position keys and that a non-approximate one omits the flag. The third test shows that a half position is no position. The validator and the command line code, defined elsewhere, build these values and print them.
