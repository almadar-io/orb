## What this file is for
Lines: 1-19
This module holds the syntax highlighter that CodeBlock paints with: the light build of the Prism based highlighter, its element builder, a dark and a light colour scheme, and every registered grammar. The header says it is loaded on demand, so the first load chunk carries none of it, and until it arrives a block shows plain monospace text.

A comment explains why every deep import ends in the js extension: the package ships ES module files without an exports map, so Node's loader, used by the test runner, cannot resolve them otherwise. The imports bring in the SyntaxHighlighter, createHighlightElement, the vsc-dark-plus and vs styles, and the orbLanguage and loloLanguage grammars from the syntax package. Importing a default export under a chosen name is how all of them are bound.

## Grammar imports
Lines: 20-69
The light build needs each language registered by hand, so the file imports a grammar module per language. The first group covers common web and tooling languages: json, javascript, typescript, jsx, tsx, css, markdown, bash, yaml, rust, python, sql, diff, toml, go and graphql. A second group, noted as common in lessons, covers functional and systems languages such as clojure, haskell, lisp, scheme, scala, elixir, erlang, elm, fsharp, ocaml, java, c, cpp, csharp and others, down to ini. The last import is the clike base grammar. These imports run when the module loads, which is why the module itself is loaded lazily by its caller.

## Registering languages
Lines: 71-157
A long run of registerLanguage calls maps language ids to grammars. Aliases share one grammar: js points at the javascript grammar, sh and shell at bash, py at python, and cpp has c++, cc, cxx, hpp and h. The clike grammar is registered as a fallback for obscure languages.

registerProgramLanguages is exported and registers orb and lolo. Its comment says the grammars read the native language packs, so it throws until a host has installed them. That is why CodeBlock calls it only once the kernel evaluator exists.

```mermaid
flowchart LR
A[grammar modules] --> B[registerLanguage]
C[orbLanguage] --> D[registerProgramLanguages]
B --> E[prism object]
```

## What it exports
Lines: 159-159
The module exports a prism object holding SyntaxHighlighter, createHighlightElement, dark, light and clike. CodeBlock takes its type from this export with typeof import and reads these fields at runtime once the module has loaded. This file does not define who calls registerProgramLanguages beyond what its comment says.
