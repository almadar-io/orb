# tooling/syntax

This folder is the package `@almadar/syntax`: editor support for `.orb` and `.lolo`. It has three parts. The core is syntax highlighting for web pages and editors, driven by a token registry. Next to it sit the `orb-lsp` language server, which shows validation findings, completions and hover text, and the editor extensions for VS Code, Zed and Neovim.

## Where it sits

```mermaid
flowchart LR
  gen[scripts/generate-tokens.ts]
  tokens[tokens.json]
  src[src/ highlighters]
  editor[src/editor grammars]
  lsp[lsp/ language server]
  ext[editors/ extensions]
  gen --> tokens
  tokens --> src
  tokens --> editor
  lsp --> ext
```

Arrows point from a thing to the code that uses it. [`generate-tokens.ts`](scripts/generate-tokens.ts.md) reads the operator table from the std package and the pattern registry from `@almadar/core` and writes `tokens.json`. The highlighters ([`shared.ts`](src/shared.ts.md)) and the grammar generators ([`lolo-grammar.ts`](src/editor/lolo-grammar.ts.md)) read that one file. The VS Code and Zed extensions start the language server ([`extension.ts`](editors/vscode/src/extension.ts.md), [`lib.rs`](editors/zed/src/lib.rs.md)). The package sits with the other tooling packages listed in the [crate index](../../index.md).

## What it does, in plain terms

The package never keeps its own word lists. Operator, pattern and behavior names come from the registries, so a new operator is highlighted after a rebuild with no manual grammar work. The same data feeds the Prism highlighters for web pages, the TextMate grammar for VS Code, the tree-sitter queries for Zed and Neovim and the s-expression injection grammar for `.orb`.

The language server does not parse anything itself. For a `.orb` or `.lolo` file it writes the text to a temp file, runs `orb validate` with JSON output, and places each finding at its position in the original file. Completions come from `orb complete` and hover text from `orb signatures`. A preview server inside the language server draws a right-to-left preview of `.orb` files, including the Al-Jazari state machine diagram.

## Key concepts

- **Token registry.** The `tokens.json` snapshot of all valid tokens, generated from the live registries ([`generate-tokens.ts`](scripts/generate-tokens.ts.md)).
- **Prism language.** The highlighter definition for each language ([`prism-orb.ts`](src/prism-orb.ts.md), [`lolo/prism-lolo.ts`](src/lolo/prism-lolo.ts.md)), with refractor adapters for `react-syntax-highlighter`.
- **Virtual document.** The trick that wraps `.orb` JSON in a TypeScript file typed as `OrbitalSchema` so the TypeScript server validates its structure ([`virtual-document.ts`](src/editor/virtual-document.ts.md)).
- **Language server.** `orb-lsp`, which validates by running the `orb` binary ([`lsp/src/server.ts`](lsp/src/server.ts.md)).
- **JSON path position.** A path such as `orbitals[0].traits[0]` mapped to a line and character, used when `orb` reports only a path ([`json-path.ts`](lsp/src/json-path.ts.md)).
- **Tree-sitter grammar.** The incremental grammar for `.lolo` that Zed uses ([`grammar.js`](editors/zed/tree-sitter-lolo/grammar.js.md)).
- **Colour palette.** One set of token colours shared by `.orb` and `.lolo`, chosen for WCAG AA contrast on each code surface ([`colors.ts`](src/colors.ts.md)).

## How the code is organised

| Path | What it holds |
|---|---|
| [`src/`](src/index.ts.md) | The public entry, [Prism definitions](src/prism-orb.ts.md) for [`.orb`](src/prism-orb.ts.md) and [`.lolo`](src/lolo/prism-lolo.ts.md), [`colors.ts`](src/colors.ts.md), [`shared.ts`](src/shared.ts.md), [`i18n.ts`](src/i18n.ts.md). |
| [`src/editor/`](src/editor/index.ts.md) | Grammar generators ([`lolo-grammar.ts`](src/editor/lolo-grammar.ts.md), [`nvim-grammar.ts`](src/editor/nvim-grammar.ts.md), [`sexpr-grammar.ts`](src/editor/sexpr-grammar.ts.md)), the [virtual document](src/editor/virtual-document.ts.md) and the [diagnostic mapper](src/editor/diagnostic-mapper.ts.md). |
| [`scripts/`](scripts/generate-tokens.ts.md) | [`generate-tokens.ts`](scripts/generate-tokens.ts.md), [`build-grammars.ts`](scripts/build-grammars.ts.md), [`check-zed-extension.ts`](scripts/check-zed-extension.ts.md). |
| [`lsp/`](lsp/src/server.ts.md) | The server: [`server.ts`](lsp/src/server.ts.md), [`completion.ts`](lsp/src/completion.ts.md), [`hover.ts`](lsp/src/hover.ts.md), [`diagnostic.ts`](lsp/src/diagnostic.ts.md), [`binary-resolution.ts`](lsp/src/binary-resolution.ts.md), and the launcher [`orb-lsp.js`](lsp/bin/orb-lsp.js.md). |
| [`lsp/src/preview/`](lsp/src/preview/preview-server.ts.md) | The right-to-left preview: [server](lsp/src/preview/preview-server.ts.md), [HTML shell](lsp/src/preview/html-shell.ts.md), [`.orb` renderer](lsp/src/preview/orb-renderer.ts.md), [Jazari diagram](lsp/src/preview/jazari-renderer.ts.md), [Markdown renderer](lsp/src/preview/md-renderer.ts.md), [Arabic keys](lsp/src/preview/arabic-keys.ts.md). |
| [`editors/`](editors/vscode/src/extension.ts.md) | The [VS Code extension](editors/vscode/src/extension.ts.md) and its [esbuild script](editors/vscode/esbuild.js.md), the [Zed extension](editors/zed/src/lib.rs.md) with its [tree-sitter grammar](editors/zed/tree-sitter-lolo/grammar.js.md). A Neovim folder holds queries and syntax files. |

## Reading order

1. [`scripts/generate-tokens.ts`](scripts/generate-tokens.ts.md), to see where the word lists come from.
2. [`src/index.ts`](src/index.ts.md) and [`src/shared.ts`](src/shared.ts.md), for the public surface and the shared pattern builders.
3. [`src/editor/virtual-document.ts`](src/editor/virtual-document.ts.md), for the wrapper trick behind free validation.
4. [`lsp/src/server.ts`](lsp/src/server.ts.md), to see how `orb validate` becomes diagnostics.
5. [`lsp/src/completion.ts`](lsp/src/completion.ts.md) and [`lsp/src/hover.ts`](lsp/src/hover.ts.md), for the two features built on other `orb` commands.
6. [`editors/vscode/src/extension.ts`](editors/vscode/src/extension.ts.md), then [`editors/zed/src/lib.rs`](editors/zed/src/lib.rs.md), for how editors start the server.

## For contributors

**The registries are the source.** Do not hand-edit word lists. Run `pnpm run generate` to refresh `tokens.json`, then `pnpm run generate-grammar` (or `build`) to write the grammars into `dist`. The package guide says never to edit `dist/` output by hand.

**The server runs `orb`, nothing else.** Validation, completion and signatures come from the `orb` binary's JSON output. A new language rule goes into `orb`, and the server only maps its answer to editor positions. [`binary-resolution.ts`](lsp/src/binary-resolution.ts.md) finds the binary and is testable without the connection.

**Check the Zed extension.** `pnpm run check:zed` runs [`check-zed-extension.ts`](scripts/check-zed-extension.ts.md). Zed silently stops highlighting `.lolo` if the highlights query uses a node type the grammar does not declare, or if the grammar pin names a commit without the grammar folder.

**Tests.** The server helpers are covered by [`server.test.ts`](lsp/src/server.test.ts.md), [`completion.test.ts`](lsp/src/completion.test.ts.md) and [`hover.test.ts`](lsp/src/hover.test.ts.md). Some run the `orb` package through `npx`, which is why the vitest timeout is thirty seconds ([`vitest.config.ts`](lsp/vitest.config.ts.md)). The package's own tests are in `src/__tests__`.
