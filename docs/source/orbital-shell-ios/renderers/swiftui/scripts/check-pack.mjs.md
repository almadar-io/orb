## What this file is for
Lines: 1-11
This is a small Node script, written as an ES module with the mjs extension, that checks that the SwiftUI renderer pack is consistent. A comment at the top says it has no dependencies, and that it checks a manifest block named orbRenderer, its declared directories, that every per-pattern Swift source is a covered pattern, and that no renderer is a wrench emoji placeholder. It sits in the scripts folder of the SwiftUI renderer pack inside the iOS shell crate.

The first line is a shebang, so the file can be run directly with node. It imports fs and path from the node: prefix, which names built-in modules. The root directory is computed from the script's own URL: import.meta.url holds the module's file URL, and the parent of its directory is the pack root. The script reads package.json there, parses it and takes the orbRenderer block. An empty problems array collects messages instead of stopping at the first failure.

## Checking the manifest
Lines: 12-17
If there is no orbRenderer block, one problem is recorded. Otherwise the checks run. The target must be ios. The rendererInterface must be an integer, tested with Number.isInteger. The coverage must be a non-empty array. A for loop over the keys sources, fixtures and patternsRegistry records a problem for each one that is missing. Template literals with backticks insert values into messages.

```mermaid
flowchart LR
A[package.json] --> B[orbRenderer block]
B --> C[target and interface]
B --> D[coverage list]
B --> E[required keys]
```

## Checking the sources
Lines: 18-30
The sources path is joined from the root and the declared sources directory, with the nullish coalescing operator giving an empty string if missing. The coverage array becomes a Set for quick lookup. For each of four tiers, atoms, molecules, organisms and templates, the script skips folders that do not exist, then reads every file that ends in swift.

Each file name is turned into a pattern name: the extension is cut off with slice and underscores become dashes with replaceAll, so stat_badge.swift becomes stat-badge. A problem is recorded if the pattern is not in the coverage set. A second problem is recorded if the file text contains the wrench character, written as a unicode escape, which marks an unfinished renderer. Finally the fixtures directory must exist.

```mermaid
flowchart LR
A[Tier folder] --> B[swift files]
B --> C[Pattern name]
C --> D[In coverage]
B --> E[No placeholder mark]
```

## Reporting the result
Lines: 31-35
If any problems were collected, the script prints them to standard error with their count, one per line, and exits with a non-zero status so a build step fails. Otherwise it prints a success line with the target, the interface number and the number of covered patterns. The script never edits files. Which command runs it, and which manifest fields the other parts of the shell read, is defined outside this file.
