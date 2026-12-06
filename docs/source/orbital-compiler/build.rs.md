## What this file is for
Lines: 1-26
This is a Cargo build script for orbital-compiler. As the header says, it generates ErrorCode::ALL and ErrorCode::description() from the enum's own doc comments. A file named build.rs at the crate root runs before the crate compiles, and it can write generated Rust into the output directory that the crate then includes.

It imports std::fmt::Write so it can use writeln on a String. SOURCE is the path of the file holding the enum, src/phases/validation/error.rs. doc_of takes a slice of syn attributes and returns the doc text. Doc comments are stored as attributes whose path is doc, so it filters for those, matches the Meta::NameValue form, extracts the string literal, trims it, and joins the lines with spaces. The nested match patterns show destructuring of syn's expression types.

```mermaid
flowchart LR
A[error.rs] --> B[syn parse_file]
B --> C[doc_of]
C --> D[error_code_docs.rs]
```

## The main function
Lines: 27-52
main prints the rerun-if-changed directive, which tells Cargo to rerun the script only when the source file changes. It reads the file, parses it with syn::parse_file and finds the enum named ErrorCode with find_map and a match guard. The expect calls turn any failure into a build panic with a clear message, which is the usual way build scripts fail.

For each variant it gets the doc and writes two kinds of line into two String buffers: a list entry for the ALL constant and a match arm for the description method, formatting the doc with the debug specifier so that it becomes a quoted, escaped Rust string literal. It then formats an impl block containing a pub const ALL slice, with a static lifetime, and a description method that matches on self. The result is written to error_code_docs.rs inside the directory named by the OUT_DIR environment variable.

## How the crate uses it
Lines: 1-52
The crate's error module, which is outside this file, includes the generated file so that ErrorCode lists every code in declaration order and exposes the text of each variant's doc comment through description. That keeps the documentation and the code in sync without a hand maintained table.
