## What this module is for
Lines: 1-11

This is the root of the program module in orbital-lolo. Its doc comment says it deals with a program as printed text: the canonical .orb JSON and the generated-file view that the orb emit command shows. The file declares one public submodule, generated, with pub mod, which makes that module's public items reachable from outside the module. The submodule's contents live in another file.

The single function here is canonical_orb_json. It takes a shared reference to an OrbitalSchema, imported from orbital_core_base, and returns a Result holding a String or a serde_json::Error. Borrowing the schema with an ampersand lets the caller keep ownership while the function only reads it. Returning Result with the question mark operator is the standard Rust way to pass errors up: each fallible step either yields its value or returns early with the error.

The body converts the schema into a generic serde_json value, then calls canonical_json from the orbital_core_eval util module, which is defined elsewhere, and pretty prints the result. The doc comment says these are the bytes that orb emit orb with an output flag writes to a file.

```mermaid
flowchart LR
A[OrbitalSchema] -->|to_value| B[JSON value]
B -->|canonical_json| C[Sorted value]
C -->|to_string_pretty| D[Pretty text]
```

## The test
Lines: 12-32

The test module is gated with cfg test, so it compiles only under cargo test. It parses a tiny schema with parse_schema, prints it twice, and checks the two outputs are equal, which shows the output is stable. It then reads the text back into a serde_json value, collects the object keys, sorts a clone, and asserts the keys already were in sorted order. Last it checks that the text starts with a brace, a newline and two spaces before a quote, proving it is pretty printed. Cloning the key vector before sorting shows ownership at work: the original is kept for comparison.

## How the crate uses it
Lines: 32-32

Anything in orbital-lolo that needs the exact on-disk .orb text calls canonical_orb_json, so every producer of .orb output shares one printing path with sorted keys. The generated submodule, defined in its own file, builds on the same program view. Callers outside this file are not shown here.
