## What this file is for
Lines: 1-29
This is the crate root of orbital-compiler, the L2 layer that takes Orbital schemas and turns them into generated code through the Orbital Intermediate Representation, called OIR. The module documentation draws the pipeline as parse, validate, enrich, resolve, OIR, backend, generated code, and shows two ways to call it: compile_file to get only the OIR, or generate_from_file to produce a full output directory.

The doc comments use the rustdoc convention: lines starting with three slashes-and-a-bang document the enclosing item, here the whole crate. The example block is marked rust,ignore, which tells rustdoc to show it but never compile it as a doctest.

```mermaid
flowchart LR
A[Parse] --> B[Validate]
B --> C[Enrich]
C --> D[Resolve]
D --> E[OIR]
E --> F[Backend]
```

## Module layout and the path attribute
Lines: 30-51
The file declares the modules of the crate. Three are plain declarations: composition, loader and phases. The others use the path attribute on a mod item, which tells the compiler to load the module body from a named file instead of the default location. So type_infer lives in inference/type_infer.rs, generate, mixed and shell live under codegen, and exhaustive_tests and test_generator live under testing.

The comment at the top explains the reason: directories under src are only for organization, and each module keeps a flat public path such as orbital_compiler::generate. This shows how Rust separates the file tree from the module tree. Each module is declared pub, so downstream crates can reach it.

## Re-exports
Lines: 52-71
The pub use lines build the public surface. The first two re-export names from orbital_core_base::language under new names, pattern_registry and embedded, so callers need not depend on the core crate directly. The rest lift the most used items to the crate root: ComposeError from composition, the exhaustive test types, the generate entry points and backend types, and the phase functions and types from phases.

A pub use re-export makes an item visible at a new path without moving it. The phases group includes compile_file, compile_json, compile_schema, compose_schema, parse_file, the two validation entry points, CompileResult, CompilerError and CompilerOptions. All of these are defined in other files.

```mermaid
flowchart LR
A[lib.rs] --> B[phases]
A --> C[generate]
A --> D[composition]
A --> E[exhaustive tests]
A --> F[core base re-exports]
```

## How the rest of the crate uses it
Lines: 71-71
This file holds no logic. Callers such as the CLI import everything through these root paths, and the module tree here decides which files compile into the crate. The loader, phases and codegen directories described above are where the real work happens, and the sibling files in this batch cover the loader and the inline, compose and enrich phases.
