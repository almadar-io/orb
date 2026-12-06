## What this file is for
Lines: 1-23

This is the entry script of the pattern-sync tool. It is not a library barrel: it runs the whole sync when loaded, from top to bottom, with top-level statements. It imports scanAllComponents and getPublicComponentExports from a scanner module, parseAllComponents from the parser, four functions from the writer module, and generatePatternTypes from the generator module. All of those are defined elsewhere in this folder.

## Flags and scanning
Lines: 6-12

Two constants read command line flags from process.argv with includes: dryRun for the dry-run flag and verbose for the verbose flag. The scan then runs in steps. allFiles is the result of scanning every component, publicExports is the set of public component names, and files is the filtered list that drops files marked typesOnly and keeps those whose file name is in the public set. The filter uses an arrow function and the negation and logical and operators.

## Parse, write and report
Lines: 12-18

parseAllComponents takes the files, the verbose flag, all files and the public exports and returns parsed components. syncToRegistry writes them into the registry, taking the dryRun flag, and returns a report. Then writePatternTileGeometry and writeGameFontFamilies write two generated side files and return their paths, which the script logs with template strings.

```mermaid
flowchart LR
A[scan] --> B[filter public]
B --> C[parse]
C --> D[syncToRegistry]
D --> E[geometry and fonts]
```

## Orphan check and types
Lines: 19-23

If this is not a dry run, assertNoOrphanPatterns is called with the public exports, which presumably throws if the registry has patterns without a component, as its name says. Finally generatePatternTypes is called with dryRun, and the script logs the count and output path. The order matters: the type file is generated after the registry is up to date, since it reads the registry from disk.

The tool is run as a script, not imported, so the process exit comes from an uncaught throw or from the end of the module.

```mermaid
sequenceDiagram
participant I as index
participant W as writer
participant G as generator
I->>W: sync registry
I->>W: assert no orphans
I->>G: generate types
```
