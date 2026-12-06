## What the scanner is for
Lines: 1-68
This file is the component scanner of the pattern-sync tool. Pattern-sync turns the React design system into a registry of patterns that .lolo programs can render, and the scanner is the first stage: it walks the design-system directories and decides which source files exist, what atomic tier each one belongs to, and which of them may contribute what.

The imports pull directory constants and two exclusion lists from a sibling config module, which is defined elsewhere. The ScannedFile interface is the record every scan function returns. It carries the absolute and relative paths, the file name without extension, a level that is one of four string literals, and an optional client name. A union of string literals is the TypeScript way to make a closed set of names that the compiler checks.

Two optional fields, onlyExports and typesOnly, change how a file is used. onlyExports is a ReadonlySet of names, meaning the file may contribute only those exported types to the registries. typesOnly means the file feeds the type registries but can never become a pattern. The long comments explain the bugs that forced these fields, such as a core module that held a useful union beside a persistence model that must stay opaque.

```mermaid
flowchart LR
A[ScannedFile] --> B[onlyExports]
A --> C[typesOnly]
A --> D[level]
```

## Levels and the directory walkers
Lines: 69-184
VALID_LEVELS is a Set and ATOMIC_LEVELS is a readonly tuple declared with as const, which freezes the literal types. levelFromPath splits a relative path on slashes and walks the segments from the end, returning the nearest ancestor named atoms, molecules, organisms or templates. A loop that counts down from the last index is how it finds the nearest match. It returns undefined when no tier appears, and the return type says so.

scanDir is the client-side walker. It reads a directory with readdirSync and withFileTypes, recurses into subdirectories except node_modules and __tests__, accepts .ts and .tsx but not .d.ts files, and skips names in EXCLUDE_FILES and names ending in an EXCLUDE_PATTERNS suffix. Recursion with the spread operator builds one flat array.

collectComponentFiles does the same walk for core but derives the level from the path. Its return type is an array of either a ScannedFile or an object with an unleveled key. This is a hand-made tagged union: the caller tests with the in operator to tell the two shapes apart. A file with no tier directory is wrapped as unleveled instead of being given a guessed level.

```mermaid
flowchart LR
A[levelFromPath] --> B[collectComponentFiles]
B --> C[ScannedFile]
B --> D[unleveled]
E[scanDir] --> C
```

## Core and client scans
Lines: 185-277
scanCoreComponents walks the whole components tree plus the core atoms directory beside it. It then asks getPublicComponentLevels, defined later in this file, for a map from component name to tier. For each unleveled file it keeps the file only if a public barrel exports that name, and it takes the barrel's tier. Files under providers, lib or hooks directories are dropped by a regular expression, because they are React infrastructure and not renderable patterns.

scanClientComponents walks each client folder under the clients directory and calls scanDir for every level, so client components are classified by folder name. scanAllComponents combines core, the type source files and the clients. A coreOnly flag skips the clients. Default parameter values, such as componentsDir defaulting to COMPONENTS_DIR, show how TypeScript lets callers omit arguments.

## Type-only sources
Lines: 278-414
scanTypeSourceFiles collects files that are never components but whose types component props mention. Its roots list names the lib directory, the core lib and types directories, every nested types or lib directory found by findTypeDirs, and three single files from the core package: payloads, asset and agent-trace-view. Each long comment records the concrete failure that adding the root fixed, such as shapeless object props and hundreds of generated errors.

An inner arrow function named walk captures the out array and the seen set by closure, so the same path is never added twice. A root may be a file or a directory, and statSync tells them apart. The function returns the walked files plus the results of scanAdmittedCoreTypes and scanExcludedTypeBearers.

scanExcludedTypeBearers walks the components tree for names in EXCLUDE_FILES and returns them marked typesOnly. They are excluded as patterns but their exported types are still needed.

## Admitted core types
Lines: 415-503
CORE_TYPE_ADMISSIONS is a ReadonlyArray of readonly tuples. Each pairs a core module path with the exported names that may be seen from it. The entries cover ControlValue, FileValue, the agent trace types, canvas theme roles, edit focus, and circuit step results. The comments explain that admitting by name keeps shapes read from core, so they cannot drift from a copy.

scanAdmittedCoreTypes turns each tuple into a ScannedFile with onlyExports set to a new Set of the names. It uses destructuring in the for loop to name the tuple parts. findTypeDirs walks a tree and collects every directory named types or lib at any depth.

```mermaid
flowchart LR
A[scanTypeSourceFiles] --> B[scanAdmittedCoreTypes]
A --> C[scanExcludedTypeBearers]
A --> D[findTypeDirs]
B --> E[CORE_TYPE_ADMISSIONS]
```

## Reading the public barrels
Lines: 504-695
readBarrelExportsTransitive reads a barrel file as text and follows star re-exports. It keeps a visited set to avoid cycles. It uses three regular expressions: one for named export lists, one for exported declarations, and one for export star statements. Using exec in a while loop steps through every match. Names with as aliases are recorded by their alias, and type prefixes are stripped. For a star re-export it tries several candidate paths, picks the first that exists, and recurses, passing down the tier.

findPatternsMetadataFiles walks the tree for files named patterns.ts. buildPublicSurface reads the four core tier barrels, then the core atoms barrel, whose atoms exports it resolves one by one, then every patterns.ts. It returns the name set and the name-to-tier map together. The two exported getters, getPublicComponentExports and getPublicComponentLevels, each return one half.

Other pattern-sync files, defined elsewhere, call these functions to decide which components become patterns and which files only feed the type registries.
