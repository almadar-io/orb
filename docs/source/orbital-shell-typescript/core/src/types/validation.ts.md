## What this file is for
Lines: 1-61
This file holds the validation error types: the shape every validator pass emits, for both .orb and .lolo. The header says ValidationError is the wire shape with code, path, message and an optional suggestion. The code type is an open string so the Rust validator can add new codes without a new release of this package, and a constant documents the known ones.

The file imports a generated JSON file of validation codes using an import attribute, with { type: 'json' }. It declares a private interface ValidationCodeEntry with code, category and description, and assigns the imported JSON to a readonly array of that type, which makes the compiler check the JSON's shape. ValidationError is an interface with code, path, message and optional suggestion. ValidationErrorCode is a plain alias of string.

## Reading the orbital index from a path
Lines: 62-92
ORBITAL_PATH_PREFIX is a regular expression matching orbitals[ then digits, an optional parenthesized name and a closing bracket. orbitalIndexOfValidationPath takes a string, a readonly array of strings and numbers, or undefined, and returns a number or null. For an array whose first item is the string orbitals it returns the next item if it is a number. Otherwise it calls itself on the first item, which is recursion on a smaller input. For a string it runs the regex with exec and converts the first capture group to a number. The comment says the path may come split into segments or not, and a schema-level path gives null.

ValidationResult is an interface with ok, errors and warnings. The comment says ok is true only if there are zero errors and zero warnings, and says it differs from ValidationResults in app.ts, which is the persisted shape keyed on a different issue type.

```mermaid
flowchart LR
A[Validation path] --> B[orbitalIndexOfValidationPath]
B --> C[Index number]
B --> D[null]
```

## Known codes
Lines: 93-136
KNOWN_VALIDATION_ERROR_CODES is built with Object.fromEntries from the entries of the JSON, mapping each code to itself. The comment says it is never hand-listed and lists the prefixes: ORB_BINDING, ORB_E and ORB_EFF, ORB_GEN, ORB_O and ORB_P and ORB_S, ORB_QUERY, ORB_RUI, ORB_SLOT, ORB_SVC, ORB_UI, ORB_X and ORB_ID. KnownValidationErrorCode is declared as plain string.

isKnownValidationErrorCode checks code in the record. Its comment admits the type system cannot narrow an in check against such a record without a helper, so the function returns boolean instead of a type predicate.

The barrel file index.ts re-exports all of this. Any consumer that displays or groups validator output uses ValidationError and ValidationResult from here, and the Rust compiler is the source of the codes.

```mermaid
classDiagram
ValidationResult --> ValidationError : errors
ValidationResult --> ValidationError : warnings
ValidationError --> ValidationErrorCode : code
```
