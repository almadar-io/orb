## What this file is for
Lines: 1-18
This is the root of the ir module in the base crate. The doc comment introduces the Orbital Intermediate Representation, OIR, as the universal intermediate representation for multi-backend code generation. It is language-agnostic, with no target-specific fields, serializable in JSON and MessagePack, complete, and validated by the time it exists. A code block marked as text shows the pipeline: the orb schema is parsed, validated, enriched and resolved into OIR, and then a backend writes generated code. Writing a text block in a doc comment keeps rustdoc from trying to run it as a test.

## Declaring the submodules
Lines: 19-30
The file declares twelve public submodules with pub mod: cycle, effects, embedded_traits, gated_traits, expr, layout, literal, pretty, render, step, types and validation. In the crate root this directory is mounted as the module ir through a path attribute, so other code writes crate ir expr. The files for cycle, effects, embedded_traits, gated_traits, expr, layout, literal and pretty are covered by their own lessons. The render, step, types and validation modules are defined in other files and are not shown here.

```mermaid
flowchart LR
A[ir mod] --> B[expr]
A --> C[effects]
A --> D[types]
A --> E[literal]
A --> F[7 more modules]
```

## Re-exports
Lines: 32-40
The file re-exports the contents of eight of the submodules with pub use and a glob. A glob re-export makes every public item of the module available directly under ir, so code can write ir OirExpr instead of ir expr OirExpr. The modules cycle, layout and step are not re-exported, so their items keep the longer path, such as ir layout Repr. This is a design choice about which names are common enough to flatten.

Across the crate, the effects, expressions, types and validation items of this module are the shared vocabulary of the compiler, the shells and the validator, and every one of them imports from ir.
