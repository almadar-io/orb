## What this file is for
Lines: 1-30
This small file is the pattern type entry for the types folder. It does not define the pattern list. It re-exports PATTERN_TYPES, isValidPatternType and the PatternType type from the patterns folder, which the header calls the single source of truth. The comment says the list is generated from patterns-registry.json.

The syntax export { ... } from path forwards values, and export type { ... } from path forwards only a type, which is erased at build time. The one thing defined here is PatternTypeSchema, which is z.string(). Its comment explains that it accepts any string, because the check against the full registry happens at run time.

```mermaid
flowchart LR
A[patterns index] --> B[PATTERN_TYPES]
A --> C[isValidPatternType]
D[pattern.ts] --> E[PatternTypeSchema]
```

The barrel file index.ts re-exports all four names. Schemas elsewhere in the package that need a pattern type accept a string and rely on isValidPatternType for the real check.
