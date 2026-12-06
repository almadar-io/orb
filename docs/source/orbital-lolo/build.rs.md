## What this file is for
Lines: 1-37
This build script generates a table of language constructs for the lolo reference from the crate's own syntax definitions. It reads src/syntax/ast.rs, parses it with the syn crate, and writes Rust source into the build output folder that the crate includes. The reference command can then describe every public struct and enum in the AST using the very doc comments the authors wrote.

The imports are ToTokens from quote and the fmt Write trait, which lets the code use write! on a String. SOURCE names the file. doc_of takes a slice of syn attributes, keeps those named doc, and pulls out the string literal from each. A doc comment in Rust is really an attribute, so triple-slash text becomes an attribute with a name and a value. The function matches deeply on the attribute's meta and expression to reach the string, trims each piece, joins them with spaces and trims again.

type_text turns a syn Type back into text through to_token_stream and then removes the spaces the token printer inserts around angle brackets, commas and double colons, so Vec of String reads naturally.

## Emitting one field
Lines: 39-45
field appends one entry to a string, in the form of a ConstructField struct literal with a name, a type text and a doc. The format string uses the debug specifier with a colon and question mark inside braces, which prints each value as a quoted, escaped Rust string literal, so the generated code is valid even when the doc text contains quotes. The write macro returns a Result, and unwrap is acceptable here because writing to a String cannot fail.

```mermaid
flowchart LR
A[ast.rs] -->|syn parse| B[Public items]
B --> C[doc_of and type_text]
C --> D[ast_reference.rs]
```

## The main function
Lines: 47-92
main prints cargo rerun-if-changed for the source so the table regenerates only when the AST file changes. It reads and parses the file with expect messages, since a build script that fails should fail loudly. It then starts a string that opens a static CONSTRUCTS slice of Construct values.

It walks the top-level items of the file. For a public struct, it matches a Struct item with a guard using matches on the visibility, and collects each named field with its type and doc. For a public enum, it collects each variant with the joined types of its fields and the variant's doc. Any other item is skipped with continue, and the match is an expression that yields a tuple of name, kind, doc and fields. The kind is the string struct or enum.

Each tuple becomes one Construct line written with writeln. After the loop the slice is closed, and the text is written to ast_reference.rs inside the folder named by the OUT_DIR environment variable, which Cargo sets for build scripts.

## How the crate uses it
Lines: 90-92
The generated file is included by the crate's reference module, listed in lib.rs under tooling and defined elsewhere, which defines the Construct and ConstructField types the generated code names. Because the table is produced from the AST source, the reference cannot drift from the parser's real structures. Only public items appear, so internal helper types stay out of the documentation.

```mermaid
sequenceDiagram
participant C as Cargo
participant B as build.rs
participant R as reference module
C->>B: run before compile
B->>B: parse ast.rs
B-->>C: write ast_reference.rs
C->>R: include generated table
```
