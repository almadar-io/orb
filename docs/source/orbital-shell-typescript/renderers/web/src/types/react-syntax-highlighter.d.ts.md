## What this file is for
Lines: 1-5

This ambient declaration file makes deep imports of react-syntax-highlighter type-check when they use a .js extension. The comment explains that the types package declares these paths without the extension, and that the .js form is required by Node's ES module resolution and by vitest, as used in the CodeBlock component. The file has no run-time code.

## The core modules
Lines: 6-36

Every block has the same shape: declare module with a path ending in .js, containing export brace default brace from the same path without the extension. That re-exports the default export that the types package already describes, so the .js path gets identical types. First come the prism-light entry and two color styles, vsc-dark-plus and vs. Then come language definitions for json, javascript, typescript, jsx and tsx. Ambient module declarations by exact string name tell the compiler what an import of that exact path returns.

```mermaid
flowchart LR
A[import path with .js] --> B[declare module]
B --> C[types package without .js]
```

## The language list
Lines: 38-204

The remaining blocks repeat the pattern for the language grammars under languages/prism: css, markdown, bash, yaml, rust, python, sql, diff, toml, go, graphql and clojure, then haskell, lisp, scheme, scala, elixir, erlang, elm, fsharp, ocaml, java, c, cpp, csharp, objectivec, php, ruby, swift, kotlin, lua, r, dart, julia, fortran, perl, powershell, makefile, nginx, ini and clike. The last block declares the create-element helper at the package's esm folder. Importing only the grammars needed, in place of the whole library, keeps the bundle light, which is why so many exact paths are listed.

CodeBlock imports these exact paths, and the types come from the declarations here. The real modules and their types are defined in the react-syntax-highlighter packages.
