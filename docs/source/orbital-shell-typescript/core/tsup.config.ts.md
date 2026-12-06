## What this file is for
Lines: 1-32
This is the build configuration of the core package, using tsup, a bundler built on esbuild. It is not part of the runtime. It imports defineConfig from tsup, Node's fs and path, and four things from the package's own source: BINDING_CONTEXT_RULES, buildProgramTypes, PROTOCOLS and buildUiVocabulary. The config file therefore runs TypeScript from the package while building the package.

The default export is the result of defineConfig, which is an identity helper that gives the object a type. The entry object maps output names to source files: the root index, types/index, factory, factory-runtime, lolo-document, builders, patterns, kernel-wire, i18n, themes, fixtures, behavior-package and language-data. Each key becomes a separate entry point in dist, which is how the package exposes subpaths such as the types folder or the generated kernel wire file.

## Build options
Lines: 26-33
format is esm only. dts true asks tsup to emit type declarations. clean true wipes dist before each build, which is why other processes must not read dist while it builds. sourcemap is false, splitting and treeshake are true so shared code goes into chunks and unused exports are dropped, and outDir is dist. onSuccess is an async function that runs after the bundle is written.

## Post-build data files
Lines: 34-77
The first part of onSuccess copies pattern JSON files from src/patterns into dist/patterns, such as patterns-registry.json, event-contracts.json and services-registry.json, skipping files that do not exist, and copies the registry again under the name registry.json for older consumers. It prints a line when done.

The second part creates dist/language and writes generated language data. binding-rules.json comes from BINDING_CONTEXT_RULES, program-types.json from buildProgramTypes, and protocols.json from PROTOCOLS. Each is written with JSON.stringify and two-space indentation plus a newline. It then reads every JSON file in the themes folder, parses them with a cast to ThemePresetKeys, builds the UI vocabulary with the Lucide icon list read from src/lucide-icons.txt and writes ui-vocabulary.json. Finally it copies three generated language files, vocabulary.json, constructs.json and validation-codes.json, into dist/language.

```mermaid
flowchart LR
A[tsup build] --> B[dist bundles]
A --> C[onSuccess]
C --> D[dist patterns]
C --> E[dist language]
```

The orb binary and the lolo lints read what is placed in dist/language, so this file is how language data is shipped with the npm package. Nothing in the rest of the crate imports it.

```mermaid
flowchart LR
A[BINDING_CONTEXT_RULES] --> E[dist language]
B[buildProgramTypes] --> E
C[PROTOCOLS] --> E
D[buildUiVocabulary] --> E
```
