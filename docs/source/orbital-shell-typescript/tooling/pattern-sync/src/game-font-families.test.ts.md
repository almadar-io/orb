## What this file is for
Lines: 1-8

This Vitest file checks that the game font family alias table is the same on web and native. It imports readFileSync from node:fs, join from node:path, the test functions from vitest, PATTERNS_DIR and REPO_ROOT from the config module, and a JSON file named game-font-families-source.json. The JSON import uses the with type json attribute, the import attribute syntax that tells the runtime to parse the file as JSON.

Two module-level constants read generated files at load time and parse them: the core copy in the patterns directory, and the native copy under the Rust shell's dioxus renderer assets. The source JSON is the single input, and both generated files must equal it.

```mermaid
flowchart LR
A[source json] --> B[core copy]
A --> C[native copy]
```

## The test
Lines: 10-17

One test, generates one alias contract for web and native, makes four assertions. toEqual compares the core copy and the native copy to the source by deep equality. The key list of source.aliases must equal the six names fredoka, future, future-narrow, pixel, blocks and mini, in that order, with toEqual on an array. And source.unknownKey must be the string css-font-family, which names how an unrecognised font key is handled.

## How the tool uses it
Lines: 17-17

The files are produced by the writer module in this folder, which index.ts calls through writeGameFontFamilies. The test therefore guards that generator against drift between the two hosts.

```mermaid
flowchart LR
A[writeGameFontFamilies] --> B[two generated files]
B --> C[contract test]
```
