## What this file is for
Lines: 1-17
This file loads the pattern registry and component mapping from the core patterns package and initializes the pattern resolver at app startup. It imports initializePatternResolver from a sibling module, the logger, and two JSON exports from the core patterns entry point: componentMapping and patternsRegistry. The comment says the JSON is inlined in the package bundle. A logger is created with the namespace for the pattern resolver.

## Shapes of the JSON
Lines: 18-42
Three interfaces describe the JSON structures locally. ComponentMappingJson has a mappings record from a pattern name to a component name, an import path, a category and optional deprecated and replacedBy fields. PatternDefinition has a type, category, description and an optional propsSchema record with required, types and description. RegistryJson has a patterns record. These are narrow local views of data owned elsewhere, and the cast further down is a claim that the real JSON has this shape.

## The initializer
Lines: 43-80
initializePatterns returns a number, the count of component mappings. It logs a series of debug lines; two use closures or small objects, so the cost is only paid when debug logging is on. It casts the mapping JSON to ComponentMappingJson and takes its mappings field, falling back to an empty object with the logical or operator. It does the same for the registry's patterns field. A comment notes the type assertion is used since the JSON types are compatible at runtime.

It then calls initializePatternResolver with an object holding componentMapping and patternRegistry, logs an info line with both counts, and returns the number of mappings. The doc comment says it must be called once at app startup before any pattern rendering.

```mermaid
flowchart LR
A[core patterns JSON] --> B[initializePatterns]
B --> C[initializePatternResolver]
C --> D[pattern resolver state]
```

The app entry points and shells, defined elsewhere, call initializePatterns before rendering.
