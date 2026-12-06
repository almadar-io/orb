# core/src

This folder is the source of `@almadar/core`, the central type package of the TypeScript shell. It holds the type definitions every other package shares, plus small pure helpers around them: builders, schema diffing, a codec, route matching, row queries, themes, the pattern registry and typed wrappers around the kernel. Little of it decides anything. The kernel owns the meaning of a program, and this package describes the shapes and carries the answers.

## Where it sits

```mermaid
flowchart LR
  types[types/]
  diff[diff.ts]
  builders[builders/]
  i18n[i18n/]
  keval[kernel-evaluator.ts]
  krow[kernel-row-access.ts]
  lang[language-data.ts]
  types --> diff
  types --> builders
  i18n --> keval
  i18n --> lang
  keval --> krow
```

Arrows point from a file or folder to the ones that use it. The [types folder](types/index.md) is the base: the diff and builder modules import their schema and trait types. The kernel evaluator imports its vocabulary type from `i18n/`, the row-access module sits on top of the evaluator, and the language-data module also reads `i18n/` ([`language-data.ts`](language-data.ts.md)).

The folder belongs to the package `core/`, whose entry file is [`index.ts`](../index.ts.md). That file re-exports most of this folder. The wider picture is in the [crate index](../../index.md). Downstream, the package guide lists the runtime, the web renderer, the server packages and the syntax tools as users of this package.

## What it does, in plain terms

The package gives every part of the system one way to talk about a program. The `types/` folder defines an application as an `OrbitalSchema`, built from orbitals, which are built from an entity, traits and pages. Around it sit the helpers a host needs:

1. Build or change a schema with the [builders](builders/index.ts.md) and compare two schemas with [`diff.ts`](diff.ts.md), which also flags destructive changes.
2. Look up the language: the [pattern registry](patterns/index.ts.md), the [theme presets](themes/index.ts.md), the [vocabulary tables](i18n/index.ts.md) and the [protocol table](protocols.ts.md).
3. Ask the kernel through typed wrappers. [`kernel-evaluator.ts`](kernel-evaluator.ts.md) marshals JSON strings in and out of the one Rust evaluator, so no host writes an evaluator of its own.
4. Read data from disk on Node, through [`behavior-package.ts`](behavior-package.ts.md) and [`language-data.ts`](language-data.ts.md).

## Key concepts

- **Barrel file.** An `index.ts` that only re-exports names from sibling files, so users import from one place. [`types/index.ts`](types/index.ts.md) and [`patterns/index.ts`](patterns/index.ts.md) are examples.
- **Zod schema.** A runtime validator that also gives the TypeScript type through `z.infer`. [`protocols.ts`](protocols.ts.md) and [`dependency-graph.ts`](dependency-graph.ts.md) use it so the check and the type cannot disagree.
- **Kernel wire.** The generated types that orbital-core produces for calls into the kernel. [`kernel-evaluator.ts`](kernel-evaluator.ts.md) and [`kernel-row-access.ts`](kernel-row-access.ts.md) use them.
- **Factory.** A data-driven way to call a behavior with parameters: signatures, call plans, a questionnaire and a runtime overlay ([`factory/`](factory/index.ts.md), [`factory-runtime/`](factory-runtime/index.ts.md)).
- **Pattern registry.** The list of UI patterns with their props. [`patterns/definitions.ts`](patterns/definitions.ts.md) loads it from JSON and [`patterns/runtime-contract.ts`](patterns/runtime-contract.ts.md) answers questions about it.
- **Language pack.** An npm package that declares a vocabulary for another language. [`i18n/index.ts`](i18n/index.ts.md) registers it and [`i18n/localize.ts`](i18n/localize.ts.md) renders a program in it.
- **Node-only subpath.** Files that read the disk are exported from their own subpath so browser bundles never pull in `node:fs`. [`behavior-package.ts`](behavior-package.ts.md), [`language-data.ts`](language-data.ts.md) and [`fixtures.ts`](fixtures.ts.md) are the examples.

## How the code is organised

| Path | What it holds |
|---|---|
| [`types/`](types/index.md) | The type definitions: schema, orbital, entity, trait, page, effect, expression, events and more. |
| [`builders/`](builders/index.ts.md), [`builders.ts`](builders.ts.md) | Pure functions that build entities, pages and orbitals, plus the layout trait and event wiring shapes. |
| [`factory/`](factory/index.ts.md) | Factory signatures, call plans, edits ([`mutate.ts`](factory/mutate.ts.md)), parameter schemas ([`params-schema.ts`](factory/params-schema.ts.md)) and the [questionnaire](factory/questions/index.ts.md). |
| [`factory-runtime/`](factory-runtime/index.ts.md) | Applies parameters to a stored orb: [`apply-params-to-orb.ts`](factory-runtime/apply-params-to-orb.ts.md), [`extract-manifest.ts`](factory-runtime/extract-manifest.ts.md). |
| [`patterns/`](patterns/index.ts.md) | The pattern registry, its generated types ([`pattern-types.ts`](patterns/pattern-types.ts.md)) and content grading. |
| [`themes/`](themes/index.ts.md) | Built-in theme presets, theme keys and [contrast checks](themes/contrast.ts.md). |
| [`i18n/`](i18n/index.ts.md) | Vocabulary tables, the [lolo lexer](i18n/lolo-lexer.ts.md) and localisation. |
| [`access/`](access/contract.ts.md) | Shapes of a program's outside contract and a helper for inline entities. |
| [`shared-entity/`](shared-entity/merge.ts.md) | Merging field writes from several traits that share one entity. |
| [`lolo-document/`](lolo-document/index.ts.md) | A structural index over lolo source text and text-span edits. |
| [`lib/`](lib/get-nested-value.ts.md) | Two small helpers: nested value lookup and theme tone colours. |
| [`diff.ts`](diff.ts.md) | Operational and semantic schema diffs. |
| [`kernel-evaluator.ts`](kernel-evaluator.ts.md), [`kernel-row-access.ts`](kernel-row-access.ts.md), [`kernel-memory-store.ts`](kernel-memory-store.ts.md) | Typed faces of the kernel's evaluator, row access and memory store. |
| [`row-query.ts`](row-query.ts.md), [`row-predicate.ts`](row-predicate.ts.md) | Row query semantics for in-process stores, and the shell's remaining predicate helpers. |
| [`codec.ts`](codec.ts.md) | Hand-written base64, hash, HMAC, hex and URI encoders. |
| [`route-match.ts`](route-match.ts.md) | The one resolver from a path to a declared page pattern. |
| [`protocols.ts`](protocols.ts.md), [`program-types.ts`](program-types.ts.md), [`ui-vocabulary.ts`](ui-vocabulary.ts.md) | Tables that the build writes to JSON for orb to read. |

## Reading order

1. [`types/index.md`](types/index.md), to learn the shapes everything else uses.
2. [`builders.ts`](builders.ts.md), to see how an orbital is built from those types.
3. [`diff.ts`](diff.ts.md), to see how two schemas are compared and how a removal is classified.
4. [`kernel-evaluator.ts`](kernel-evaluator.ts.md), then [`kernel-row-access.ts`](kernel-row-access.ts.md), to see the typed seam to the kernel.
5. [`patterns/index.ts`](patterns/index.ts.md) and [`patterns/runtime-contract.ts`](patterns/runtime-contract.ts.md), to see how the registry is used.
6. [`factory/index.ts`](factory/index.ts.md), then [`factory-runtime/index.ts`](factory-runtime/index.ts.md), for parameterised behavior calls.

## For contributors

**A type change is a contract change.** The package guide says every downstream package and the Rust compiler mirror these types. Describe the change and get owner sign-off before editing a type or a wire shape.

**Do not edit generated files.** [`patterns/pattern-types.ts`](patterns/pattern-types.ts.md) and [`themes/index.ts`](themes/index.ts.md) are generated by pattern sync and by a script over the theme JSON files, and `src/patterns/*.json` is generated too. Fix the source or the generator, then regenerate. To add a theme, add a JSON file and rebuild.

**The kernel decides, this package carries.** Several headers here say the work moved to orbital-core: input checking, access policies, predicate compilation and config resolution. A host that needs one of those calls the kernel through [`kernel-evaluator.ts`](kernel-evaluator.ts.md). It does not write a copy.

**Tests live outside the source.** Tests are in the package's `__tests__` folder and run with `pnpm test`. The guide asks for a failing unit test first on a bug fix, written against the real implementation. It also bans `as any` and `as unknown as X`, including in tests. Lint every touched file with `pnpm exec eslint --no-warn-ignored --max-warnings 0`.
