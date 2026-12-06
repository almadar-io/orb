## What the writer is for
Lines: 1-92
This file is the registry writer of pattern-sync. It takes the parsed components and merges them into three JSON files in the patterns directory: the pattern registry, the component mapping and the event contracts. It is the last stage of the tool after the scanner and the parser, both defined elsewhere.

The imports bring in node fs and path, constants and helpers from the sibling config module, three prop-augmenting functions (withEntryProps, withSkeletonProps, withA11yProps), the shared types, and two JSON files imported with the with type json attribute, which lets TypeScript load JSON as a typed module. Three private interfaces, RegistryFile, MappingFile and ContractFile, describe the files on disk with a version, a timestamp and a Record keyed by pattern name.

readJSON is a generic function: the type parameter T is given by the caller, and a default value is returned when the file does not exist. The cast with as T trusts the file. NON_BARREL_IMPORTS is an empty record for components that would need a subpath import. buildImportPath returns a client path for client components, otherwise it builds the shell-web import from the file stem and the directory prefix before the tier segment, using lastIndexOf on the split path.

## From component to registry entry
Lines: 93-243
generateSuggestedFor splits a component name on capital letters into lowercase words, keeps words longer than two characters plus the joined phrase, and removes duplicates through a Set spread into an array.

toPatternEntry is the main conversion. It loops over the component props and builds propsSchema entry by entry. Each optional field is added with a conditional spread such as three dots, a ternary and an empty object, so absent values never appear as undefined keys. Then Object.assign applies the three injectors for entry, skeleton and accessibility props.

The category is chosen by a priority chain: learning family, then any path under a game folder, then the avl family, which keeps an existing non-game category or display, and finally inferCategory from config. The drawable and drawHost flags come from two helper predicates run over every prop schema, so they depend on type identity and not names. The returned object also sets the source file, tier, family, dimension, the description and the typical size. A component with a capabilities tag takes its own description, while others let an existing registry description win.

```mermaid
flowchart LR
A[ParsedComponent] --> B[toPatternEntry]
B --> C[withEntryProps]
B --> D[withSkeletonProps]
B --> E[withA11yProps]
B --> F[PatternEntry]
```

## Static outputs and the recursive predicates
Lines: 244-300
writePatternTileGeometry and writeGameFontFamilies write two imported JSON sources into the patterns directory, and the font file is also copied into the Dioxus renderer assets of the Rust shell. Both take a dryRun flag and return the paths.

propGroundsDrawable and propHostsDrawables are recursive. Each returns true when the schema has its marker, or when items, mapValue or any member of properties does. The parameters are typed with optional unknown fields, so each recursive call uses a cast through Parameters of the function itself, which means the first parameter type of that function. This is the way the file avoids repeating the object type.

## Mapping, contracts and change detection
Lines: 301-380
toMappingEntry always recomputes the import path from the current file, and the line with void existingEntry marks the argument as deliberately unused. Its category chain mirrors the one above. toEventContract returns null when there is nothing to write, otherwise it gives the extracted events or the old ones, keeps the old requires list, and sets entityAware when the component has an entity prop.

canonical rebuilds a value with object keys sorted and undefined entries dropped, using Object.fromEntries over entries, filter, sort and map. entryChanged compares the JSON of two canonical forms. The comment explains why it compares the whole entry: a field-by-field list silently never delivered fields it did not name.

## syncToRegistry
Lines: 381-601
syncToRegistry reads the three files, builds an empty SyncReport, and counts scanned components by client or tier. It sorts the components by tier rank, then path, then name, so the first claimant of a pattern name is decided by a total order and not by scan order. A Map named claimedBy records each claim, and alias names from PATTERN_ALIASES are reserved first.

For each component it skips a claimed name with a warning, then adds, updates or leaves unchanged the registry entry, the mapping and the contract, recording each outcome in the report. After the loop, aliases count as seen, any registry key not seen is reported as orphaned, and with pruneOrphans those entries are deleted from all three files. Aliases are then written as copies of their source entry with a new type and description. Unless dryRun is set, it stamps exportedAt and writes the three files with two-space indentation.

```mermaid
flowchart LR
A[Sort components] --> B[Claim name]
B --> C[Registry]
B --> D[Mapping]
B --> E[Contracts]
C --> F[Write files]
```

## The orphan gate
Lines: 602-651
assertNoOrphanPatterns takes the set of public component names, reads the registry and the mapping, and collects every non-client pattern whose mapped component is missing or not in that set. If any exist it sorts them and throws an Error with the count and names, so a publish cannot ship patterns that would generate an unresolvable import. The check is plain set membership. The main sync script, defined elsewhere, calls syncToRegistry and then this gate, and the scanner supplies the public set.
