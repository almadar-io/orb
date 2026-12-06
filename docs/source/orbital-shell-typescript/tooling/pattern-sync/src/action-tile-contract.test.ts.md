## What this file is for
Lines: 1-8

This is a Vitest test in the pattern-sync tool. It checks the generated contract of the ActionTile pattern: the props that the generated registry says it accepts. It imports readFileSync from node:fs, join from node:path, the test functions describe, expect and it from vitest, and PATTERNS_DIR from the local config module.

A local type, PatternRegistry, describes the part of the registry JSON the test needs: an object with a patterns field that maps a name to an object holding a propsSchema record. Declaring a narrow type at the top lets the test avoid any loose typing when it reads the parsed JSON.

```mermaid
flowchart LR
A[PATTERNS_DIR] --> B[registry json]
B --> C[action-tile props]
```

## The test
Lines: 10-26

One describe block holds one it case. It reads patterns-registry.json from the patterns directory, parses it with JSON.parse and asserts the result with as PatternRegistry. It then takes the propsSchema of the action-tile entry.

The first assertion uses expect.arrayContaining to require that the schema's key list includes action, size, disabled, categoryColors and className. The second part loops over ten names, among them isLoading, error, sortBy, searchValue, page, totalCount and selectedIds, and asserts the schema does not have each, with not.toHaveProperty. These are entity-display state props, and the test pins down that ActionTile, a presentation tile, must not carry them.

```mermaid
flowchart LR
A[required keys] --> C[assertions]
B[forbidden state keys] --> C
```

## How the tool uses it
Lines: 26-26

The test guards the generated registry output, which the pattern-sync generator in the same folder produces. It fails if the generator starts leaking base entity props into this pattern, so it works as a regression check on the generated contract.
