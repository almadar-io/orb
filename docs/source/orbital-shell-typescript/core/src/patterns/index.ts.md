## What this file is for
Lines: 1-30
This is the index module of the patterns folder in the core package of the TypeScript shell. It is a barrel file: it gathers names from sibling modules and re-exports them, so users of the package import from one place. It also holds a few small definitions of its own.

The first three lines import three JSON files with an import attribute, with type json. That is TypeScript's way of loading JSON as a typed module. The services registry, component mapping and event contracts are then exported by name on line 6. The next line re-exports the patterns registry, the registry, PATTERN_REGISTRY and getPatternDefinition from the definitions module, which is defined elsewhere.

Lines 9 to 18 re-export the pattern type machinery from pattern-types: PatternType, PatternPropsMap, PatternProps, PatternConfig, AnyPatternConfig, PATTERN_TYPES and isValidPatternType. These give compile-time validation of which pattern names exist. Content-grade classification and self-overlay pattern types are re-exported from their own single-owner modules for lint and slot consumers.

```mermaid
flowchart LR
A[index.ts] --> B[definitions]
A --> C[pattern-types]
A --> D[content-grade]
A --> E[self-overlay]
A --> F[3 JSON files]
```

## Registries and the browser-only check
Lines: 31-70
SERVICES_REGISTRY is a constant alias of the imported JSON. RUNTIMES_BY_SERVICE is a ReadonlyMap from service name to a readonly array of runtime names. It is built once at load time by turning the entries of the registry into pairs and handing them to the Map constructor. The type annotation is an example of readonly collection types: the compiler refuses writes through them.

isBrowserOnlyService looks up the service, defaulting to an empty array with the nullish coalescing operator when the name is unknown. It returns true only when the runtimes include browser and do not include node. Its comment says it is the twin of the Rust function is_browser_only in orbital-core effects, so the TypeScript and Rust hosts must agree on the answer.

COMPONENT_MAPPING and EVENT_CONTRACTS are plain aliases. The file then imports types from types.js and re-exports PROP_KINDS as a value. The export type block re-exports type-only names, which are erased at compile time and cannot be used as values. The payload types for item actions, selection change, load more, emoji pick and form submit are re-exported the same way from payloads.js.

## Registry shapes and lookup
Lines: 71-129
PatternEntry is an object type alias describing one pattern in the registry. Required fields are type and category. The rest are optional, marked with a question mark, which means the property may be absent. They include tier, family, description, suggestedFor, typicalSize, propsSchema keyed by PatternPropDef, entityAware, drawable, drawHost, fieldsContract, minUsableWidth and layoutOnly.

The doc comments explain the intent of the flags. drawable and drawHost are set by pattern-sync from the identity of the ScenePos and DrawableNode types, not from names, and decide what may compose under a canvas. fieldsContract is a string literal union of form or display, a type that allows only those two values, and consumers key on it instead of a hard-coded list of pattern names. minUsableWidth and layoutOnly come from JSDoc tags on the component.

PatternsRegistry wraps a record of patterns by name with optional version and categories. ComponentMappingEntry and ComponentMapping are private type aliases, since they are not exported. getComponentForPattern casts the JSON to the ComponentMapping type, then uses optional chaining and a nullish fallback to return the component name or null.

```mermaid
classDiagram
PatternsRegistry --> PatternEntry : patterns
PatternEntry --> PatternPropDef : propsSchema
ComponentMapping --> ComponentMappingEntry : mappings
```

## Runtime contract and prompt helpers
Lines: 131-164
The last part is more re-exports. From runtime-contract.js come getPatternRuntimeDefinition, isEntityAwarePattern, eventKeyPropsOf, isValueInputPattern, eventListPropsOf, getPatternFieldsContract, getPatternMinUsableWidths, isDrawablePattern and isDrawHostPattern. These are the functions that read the registry flags described above; their bodies are in another file.

The prompt helpers come from helpers/prompt-helpers.js, and the comment says they serve the skills package: grouping patterns by category, compact prop listings, action references, descriptions, metadata, and four allowed-pattern listings for orb in full, compact, slim and filtered forms.

The final export block brings in collectRenderUiPatternTypes, renderUiPatternTypesOf and renderUiEntriesOf from the render-ui helper, plus the RenderUiEntry type using an inline type modifier, which marks a single name as type-only inside a mixed export list.

Everything else in the package that needs a pattern name, a registry entry or a render-ui walk imports it through this barrel, so the file is the public face of the patterns folder.
