## What this file is for
Lines: 1-16

This file holds small helpers for turning Orbital names into valid TypeScript names. The doc comment says it lives here because the expression and backend emitters need ts_member_name to quote object and interface member names that are not valid identifiers.

is_valid_identifier is a private function taking a string slice. It gets a chars iterator, takes the first character with next, and uses a match with a guard: the first must be alphabetic, an underscore or a dollar sign, and then every remaining character must be alphanumeric or one of those two. The Some first if guard shows pattern matching with a condition; the fallback underscore pattern covers empty strings and bad starts.

```mermaid
flowchart LR
A[is_valid_identifier] --> B[ts_member_name]
A --> C[ts_symbol_name]
A --> D[is_valid_declaration_identifier]
```

## Declaration names and members
Lines: 18-40

is_valid_declaration_identifier is pub(crate), visible only inside the crate. It requires a valid identifier and rejects a list of reserved words through the matches! macro, which tests a value against alternative patterns and returns a bool.

ts_member_name returns an owned String. A valid identifier is returned as is; anything else is wrapped in double quotes after escape_js_string, imported from the crate's backend module. This means a dotted name such as row.category becomes a quoted member rather than unparseable TypeScript.

## Symbol names
Lines: 42-54

ts_symbol_name is for declaration positions, where quoting is not possible, such as interface, type and function names. A valid identifier is kept verbatim so existing generated names do not change. Otherwise it calls to_identifier_pascal from orbital_core_base::str_utils, producing a Pascal-cased identifier.

Both functions return String and are branches of one if else expression, so the type is the same on each branch.

## How the crate uses it
Lines: 54-54

codegen/mod.rs re-exports ts_member_name for the crate. The other emitters, defined elsewhere, call these helpers whenever a name from the program is written into generated TypeScript.
