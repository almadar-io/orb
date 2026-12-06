## What this file is for
Lines: 1-9

This is the last build step of the extension template. The comments say the compiler writes the manifest and the asset list beside the bundled program, and the extension needs them in dist. The kernel the worker runs also needs the language data that the installed packages declare, the operator table, as the orb tool reads it.

The imports are copyFileSync, readFileSync and writeFileSync from node:fs, and readLanguageBundle from the core package's language-data entry. These are synchronous file functions, fine for a short build script where there is nothing to overlap.

The script copies src/generated/manifest.json to dist/manifest.json. It then reads assets.json, parses it, and loops with a destructuring pattern over each object's from and to fields, copying the source path into dist under the target name. Those entries were written by the Rust backend: the kernel wasm file always, and an onnx runtime file when the program embeds text on device. Finally it writes dist/language.json with the serialized result of readLanguageBundle called with the current working directory.

```mermaid
flowchart LR
A[manifest json] --> D[dist]
B[assets json] --> D
C[language bundle] --> D
```

## How the template uses it
Lines: 9-9

The build script of the template runs it after vite has built the panel and worker. The Rust test in backend.rs checks that the file contains the call to readLanguageBundle and the language.json path, and the worker's kernel loader fetches that file.
