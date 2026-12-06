## What this file is for
Lines: 1-52
This is the barrel file of the editor folder in the syntax package. It has no logic: it only re-exports names from four sibling modules, so a consumer imports from one path. The header lists what is offered: a virtual document that wraps .orb JSON as TypeScript for free validation, a diagnostic mapper that maps TypeScript diagnostics back to .orb positions, and an s-expression grammar generator built from the operator registry.

Each export block names a source module with a .js suffix, which is how ES module imports are written in TypeScript projects that compile to JavaScript. The first block re-exports the wrap and unwrap functions, the virtual path helper, and the two offset constants. The second re-exports the position mapping functions along with the types Position, Range, DiagnosticSeverity, OrbDiagnostic and TsDiagnostic. The inline type keyword on a name marks an export that exists only for the type checker and is erased at build time, which keeps type-only exports safe under the isolated modules setting.

The third block re-exports the Neovim generators and a grammar node loader with the GrammarNodes type from the nvim grammar module. The fourth re-exports the s-expression generators, the two operator listing helpers and the TmInjectionGrammar type.

```mermaid
flowchart LR
A[index] --> B[virtual-document]
A --> C[diagnostic-mapper]
A --> D[nvim-grammar]
A --> E[sexpr-grammar]
```

The lolo grammar module is not re-exported here. It is used directly by the build-grammars script. The package entry file, defined elsewhere, exposes this barrel as the editor subpath.
