# tooling/pattern-sync/src

This folder is the source of `@almadar/pattern-sync`. The tool turns the React design system into a registry of patterns that `.lolo` programs can render. It scans the component files, reads each component's props with the TypeScript compiler, and writes JSON registries and a generated types file that the language and the renderer both read. Several test files pin the contracts the generated data must keep.

## Where it sits

```mermaid
flowchart LR
  config[config.ts]
  scanner[scanner.ts]
  parser[parser.ts]
  writer[writer.ts]
  gen[generate-pattern-types-sync.ts]
  entry[index.ts]
  config --> scanner
  scanner --> parser
  parser --> writer
  writer --> entry
  gen --> entry
```

Arrows point from a stage to the one that uses its output. The entry script [`index.ts`](index.ts.md) imports the scanner, the parser, the writer and the types generator, and runs them in order when loaded. Every stage reads paths and exclusion lists from [`config.ts`](config.ts.md), and [`types.ts`](types.ts.md) holds the shared types. The tool reads components of the web renderer and writes into the patterns folder of `@almadar/core` ([`core/src`](../../../core/src/index.md)). The [crate index](../../../index.md) lists the tool among the tooling packages.

## What it does, in plain terms

1. The [scanner](scanner.ts.md) walks the design-system folders and decides which files exist, which tier each belongs to (atoms, molecules, organisms or templates) and what each may contribute.
2. The [parser](parser.ts.md) uses the TypeScript Compiler API to find each component's exported `Props` interface and turn every prop into a structured description, with a semantic kind such as event, entity, field-ref or text.
3. The [writer](writer.ts.md) merges the parsed components into three JSON files: the pattern registry, the component mapping and the event contracts. Before it writes, three small modules add universal props: [entry animation](entry-props.ts.md), [skeleton](skeleton-props.ts.md) and [accessibility attributes](a11y-props.ts.md).
4. [`generate-pattern-types-sync.ts`](generate-pattern-types-sync.ts.md) regenerates `pattern-types.ts` in the core package from the registry. Names are sorted, so a diff shows only real registry changes.

## Key concepts

- **Pattern.** A named UI building block that a program can render, described by a registry entry with a props schema.
- **Tier.** Atoms, molecules, organisms or templates, the four levels the scanner assigns ([`scanner.ts`](scanner.ts.md)).
- **Prop kind.** A semantic marker over a prop's structural type: event, event-ref, event-listen, event-list, event-map, callback, entity, field-ref, text, entry and skeleton ([`types.ts`](types.ts.md)).
- **Render callback.** A function prop that returns a value. It never gets a kind, and a test pins how it is told from an event callback ([`render-callback-contract.test.ts`](render-callback-contract.test.ts.md)).
- **Universal props.** Props added to a schema for every pattern that forwards `className`: entry animation, skeleton and accessibility attributes.
- **Output root guard.** [`config.ts`](config.ts.md) refuses a root that is not its own checkout, so the tool cannot write generated files into a different tree.
- **Contract test.** A test that reads the generated JSON and checks one rule, such as the ActionTile props or the tile geometry table.

## How the code is organised

| Group | Files |
|---|---|
| Pipeline | [`index.ts`](index.ts.md), [`scanner.ts`](scanner.ts.md), [`parser.ts`](parser.ts.md), [`writer.ts`](writer.ts.md), [`generate-pattern-types-sync.ts`](generate-pattern-types-sync.ts.md) |
| Shared | [`config.ts`](config.ts.md) (paths, naming overrides, category rules, exclusions) and [`types.ts`](types.ts.md) |
| Universal props | [`entry-props.ts`](entry-props.ts.md), [`skeleton-props.ts`](skeleton-props.ts.md), [`a11y-props.ts`](a11y-props.ts.md) |
| Parser contract tests | [`field-ref-contract.test.ts`](field-ref-contract.test.ts.md), [`layout-only-contract.test.ts`](layout-only-contract.test.ts.md), [`visible-text-contract.test.ts`](visible-text-contract.test.ts.md), [`render-callback-contract.test.ts`](render-callback-contract.test.ts.md) |
| Generated data tests | [`action-tile-contract.test.ts`](action-tile-contract.test.ts.md), [`game-font-families.test.ts`](game-font-families.test.ts.md), [`pattern-tile-geometry.test.ts`](pattern-tile-geometry.test.ts.md), [`config.test.ts`](config.test.ts.md) |

## Reading order

1. [`types.ts`](types.ts.md), for the shapes and the list of prop kinds.
2. [`config.ts`](config.ts.md), for where the tool reads and writes.
3. [`scanner.ts`](scanner.ts.md), the first stage.
4. [`parser.ts`](parser.ts.md), the largest stage.
5. [`writer.ts`](writer.ts.md), to see the three output files.
6. [`index.ts`](index.ts.md), to see the stages run in order.
7. [`visible-text-contract.test.ts`](visible-text-contract.test.ts.md), for a small example of a parser contract test.

## For contributors

**Run it after a component change.** A new or changed pattern reaches the language only after a sync. The core package guide says `src/patterns/*.json` and `pattern-types.ts` are generated by pattern-sync, so never edit them by hand. Fix the component or the tool and rerun.

**Some files feed types only.** The scanner's `typesOnly` and `onlyExports` fields keep a file from becoming a pattern when it should only feed the type registries.

**Add a contract with a test.** Parser behavior is pinned by small test files. Each writes a probe component to a temporary directory, parses it and removes the directory in a `finally` block. Follow that shape for a new prop kind, and import the core types the parser treats as special from `@almadar/core`, because the parser only recognises them there.

**Keep web and native in step.** [`game-font-families.test.ts`](game-font-families.test.ts.md) and [`pattern-tile-geometry.test.ts`](pattern-tile-geometry.test.ts.md) check that the web and native copies of generated tables equal one source JSON. Change the source JSON and regenerate both.
