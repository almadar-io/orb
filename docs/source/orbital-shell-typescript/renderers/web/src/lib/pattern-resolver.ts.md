## What this file is for
Lines: 1-18
This module resolves a pattern configuration to the component that renders it. Its header says it uses a central pattern registry and component mapping, and that both the builder's PatternRenderer and the compiled shell's UISlotRenderer share it. It imports types from core and from the renderer's types module, plus createLogger from the logger package, and makes a logger named for the pattern resolver.

## Mapping tables and initialization
Lines: 20-77
ComponentMappingEntry and PatternDefinition are private interfaces, shapes that exist only for this file. A mapping entry names a component, its import path, a category and optional deprecated and replacedBy fields. A pattern definition has a type, a category, a description and an optional propsSchema built from PatternPropDef.

Two module-level variables, componentMapping and patternRegistry, start as empty objects and are declared with let so they can be reassigned. The comments say they are filled by a sync process or at runtime. initializePatternResolver sets both, and setComponentMapping and setPatternRegistry set one each. Module state like this behaves as a singleton: every importer sees the same tables.

```mermaid
flowchart LR
A[initializePatternResolver] --> B[componentMapping]
A --> C[patternRegistry]
D[setComponentMapping] --> B
E[setPatternRegistry] --> C
```

## resolvePattern
Lines: 79-131
resolvePattern takes a PatternConfig and returns a MappedPattern. It reads the type field by destructuring and looks it up in the mapping. If there is no entry it warns when the mapping is entirely empty, which means the app forgot to initialize it, and then throws an Error naming the unknown type. Throwing is how a function reports a failure the caller cannot continue past. A deprecated entry logs a warning with the replacement. Otherwise it validates the props and returns the component, import path, category and validated props. The doc example shows entity-table resolving to DataTable.

## validatePatternProps
Lines: 133-167
validatePatternProps splits the config into type and the rest with destructuring and rest syntax. It builds definedProps with Object.fromEntries over a filtered Object.entries. The filter callback is a type predicate, written with the is keyword, which tells the compiler that surviving entries have a FieldValue as the second element. Undefined values and functions are dropped. With no definition or schema the props pass through, allowing unknown patterns. Otherwise it copies the props, and for each declared prop marked required that is absent it logs a warning instead of throwing, which the comment says allows flexibility.

```mermaid
sequenceDiagram
participant Caller
participant Resolve as resolvePattern
participant Validate as validatePatternProps
Caller->>Resolve: PatternConfig
Resolve->>Validate: config
Validate-->>Resolve: validated props
Resolve-->>Caller: MappedPattern
```

## Lookup helpers and how the crate uses it
Lines: 169-212
isKnownPattern uses the in operator on the mapping. getKnownPatterns lists its keys. getPatternsByCategory filters the entries by category and maps back to the type names, using an empty slot in the destructuring to skip the unused value. getPatternMapping and getPatternDefinition return an entry or undefined. The two renderers named in the header call these functions, and the code that loads the JSON mapping at startup is defined elsewhere.
