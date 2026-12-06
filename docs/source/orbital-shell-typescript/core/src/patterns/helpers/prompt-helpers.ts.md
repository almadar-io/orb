## What this file is for
Lines: 1-42

This module holds helper functions that generate prompts and documentation from the pattern registry. The header says the skills package and other tools use it. It imports patternsRegistry from the patterns index and the PatternType and PatternPropDef types.

Two local type aliases describe only the part of the registry the helpers read. PatternEntry has an optional category, description, a props schema record and an entityAware flag. PatternsRegistryShape has an optional patterns record. Each function casts the registry to that shape, which lets this file depend on a narrow structure instead of the full registry type.

getPatternsGroupedByCategory builds a record from category to a list of pattern names. It loops over Object.entries of the patterns, uses uncategorized when a pattern has no category, creates the list on first use, and pushes the name cast to PatternType. The pattern type is a string literal union defined elsewhere.

## Reference tables
Lines: 43-139

getPatternPropsCompact builds a markdown table of pattern names and key props. For each pattern it takes the required props, and when there are none, the first three prop names. It joins the lines with newlines. getPatternActionsRef builds a second table of patterns that have action or event props: it checks each prop name for the words action or event in either case, or the names onSubmit and onClick, and shortens the description to fifty characters with slice.

generatePatternDescription returns the pattern name itself when the pattern is unknown, the registry description when present, and otherwise a generated string that lists required props or the number of props. This is a fallback chain, where each earlier source wins.

```mermaid
flowchart LR
A[patternsRegistry] --> B[getPatternsGroupedByCategory]
A --> C[getPatternPropsCompact]
A --> D[getOrbAllowedPatterns]
D --> E[Compact and Slim and Filtered]
```

## Lookups and the allowed list
Lines: 140-221

getAllPatternTypes returns the keys of the patterns record cast to PatternType, and getPatternMetadata returns one entry or null.

ORB_ALLOWED_ENTITY_PATTERNS is a Set of nine entity-aware patterns, such as data-list, data-grid, table-view and timeline, which stay allowed in orb render-ui trees. ORB_EXCLUDED_CATEGORIES is a Set of the debug and template categories. The comment says the game category is allowed so 2D game patterns compose, while 3D ones are excluded by a name guard.

getOrbAllowedPatterns returns a record from category to a list of objects with a name, a description and the first five prop names. It skips excluded categories, skips names containing 3-d or 3d, and skips patterns whose props schema has an entity property unless they are in the allowed set. The in operator checks for the property.

## Prompt-sized catalogs
Lines: 222-303

getOrbAllowedPatternsCompact turns the allowed patterns into markdown tables, one section per category, in sorted order. Descriptions keep only the first line and the first sixty characters. getOrbAllowedPatternsSlim writes one line per pattern, in the form name colon description, which the comment says is much smaller, about 800 tokens against 3,500, and is used for a pattern selection gate. getOrbAllowedPatternsFiltered takes a list of pattern names, turns them into a Set, and shows all props for only those patterns, for a later gate that has already chosen the relevant ones.

The params-schema file in the factory folder imports getAllPatternTypes from here to build the pattern enum, and tools of the skills package use the rest. Those tools are defined elsewhere.
