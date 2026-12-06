## What this file is for
Lines: 1-9

This is the root of the orbital-core-eval crate. Its doc comment calls it the one evaluator and the one lowering. A second comment says directories under src are organisational only: each module is still at the crate root, with flat public paths, because of a path attribute on the module declaration. The crate has a README that explains this.

The attribute cfg_attr with not std applies no_std when the std feature is off, so the crate can build without the standard library. In that case extern crate orbital_core_std as std makes a replacement crate answer to the name std, so the rest of the code can keep writing std paths. Both lines are conditional compilation, selected by a feature flag at build time.

```mermaid
flowchart LR
A[lib.rs] --> B[evaluator]
A --> C[lower]
A --> D[language_loader]
A --> E[literal_type]
A --> F[3 more modules]
```

## Module declarations
Lines: 10-33

The file declares modules in alphabetical order. evaluator, lower, proof, state_machine and util are ordinary pub mod lines, so their source lives in files or folders with those names. language_loader and literal_type use the path attribute to point to files in the language folder while keeping the module at the crate root. Visibility is pub, so other crates can reach orbital_core_eval::language_loader without a language segment.

Four test modules, codec_tests, ir_expr_tests, language_data_tests, language_registry_tests and type_compat_tests, are each gated by cfg test and a path to a file in the tests folder, so they compile only under cargo test. Each gets its own path attribute because the files do not match the module names' default locations.

## How the rest of the crate uses it
Lines: 33-33

The file itself holds no logic. It decides what is public: the evaluator with its operators, trace and context, the lowering of expressions, proof, the state machine, helpers and the language loader and literal type helper. Other crates import these modules by their flat paths. What each module contains is defined in its own file.
