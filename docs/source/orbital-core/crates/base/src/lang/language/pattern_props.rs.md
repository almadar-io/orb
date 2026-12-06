## What this file is for
Lines: 1-62
This file holds the pattern vocabulary tables the validator uses: which pattern types exist, their categories, their valid and required props, prop types, enum values and which props name bus events. The module comment says the tables are derived once, at first use, from the installed core package's patterns registry through the language_data module. They used to be a generated copy, so a new pattern or prop no longer needs a compiler rebuild. The table names and accessor signatures are unchanged from the generated file they replaced.

The imports are the cfg-gated std prelude, LazyLock from the crate's sync module, HashMap and HashSet, and the patterns function and EmbeddedPattern type from the sibling registry module. A constant array BASE_ITEM_ACTION_PROPS lists nine item-action props the validator always accepts.

Three private helpers come first. patterns_map returns the static registry map. category_of returns a pattern's category or the word component if it is empty. leak turns a Vec into a static slice by converting to a boxed slice and calling Box::leak, which deliberately never frees the memory, so the slice can live for the whole process. That is acceptable for tables built once and never dropped.

```mermaid
flowchart LR
A[patterns registry] --> B[LazyLock tables]
B --> C[PATTERN_TYPES]
B --> D[PATTERN_PROP_TYPES]
B --> E[PATTERN_EVENT_PROPS]
B --> F[accessor functions]
```

## Types, categories and item actions
Lines: 47-95
PATTERN_TYPES is a LazyLock of a HashSet of static string slices, built from the registry keys. PATTERN_CATEGORIES collects the distinct categories, and PATTERN_TO_CATEGORY maps each pattern to its category. LazyLock computes its closure on first access and then stays fixed, so each table costs nothing until someone reads it. Because the registry data is static, the tables can hold borrowed string slices with a static lifetime instead of owned strings.

VALID_ITEM_ACTION_PROPS starts from the base array turned into a set with into_iter and collect, then adds, for each pattern, the properties declared on its itemActions prop, found through a chain of and_then calls on Options. The purpose, in the comment, is to detect props an LLM invented. PATTERN_REQUIRED_PROPS keeps, per pattern, the props whose required value says they are required on the parent. filter_map with then_some drops patterns with no required props, which is a compact way to build a map that skips empty entries.

## Prop schema tables
Lines: 97-165
PATTERN_PROPS_SCHEMA maps each pattern to its set of valid prop names, skipping patterns with no schema. PATTERN_PROP_TYPES maps a pattern and prop to the allowed type names, and only includes props with concrete types, filtering out the word unknown. It uses leak to turn the vectors of types into static slices. PATTERN_PROP_ENUM_VALUES holds the allowed string literals when a prop's declared type is a bounded union of literals, such as a justify or variant type, and the validator rejects any literal outside the set. It reaches the optional list with flatten, which treats None as empty.

The nested types, such as a HashMap of HashMap of slices, show how Rust spells a two-level table, and the closures return Option so filter_map can drop empty groups.

## Event props
Lines: 167-243
PATTERN_EVENT_PROPS holds the props whose registry kind is event, which is typed EventKey in the core package, and the comment says the inline phase routes their string values through the trait-ref events rename map. The derivation is type-based, with no name heuristics.

PATTERN_EVENT_NAME_PROPS covers every prop that names a bus event. A local constant KINDS lists five kinds: event, event-ref, event-listen, event-list and event-map. For each prop, the code reads the kind with the question mark operator inside a closure that returns Option, finds the matching kind in the constant so the stored value is a static string, and takes the event field or the default word event. The result per prop is a pair of kind and field. PATTERN_EVENT_LIST_PROPS keeps just the event-list props with their event field, so the inline phase can walk an array and rewrite each item. ACTION_REQUIRED_PATTERNS is a small set of three patterns, button, icon-button and link.

## Accessors and re-exports
Lines: 245-312
A pub use re-exports is_draw_host, is_drawable and two draw tables from the crate's drawable module, so old imports resolve; the comment says those capability sets live in orbital-core and are shared with the render probe.

The accessor functions are thin wrappers: is_valid_pattern, get_pattern_category, get_pattern_props, requires_action, is_valid_item_action_prop, get_pattern_valid_props, get_prop_types, get_prop_property_types and get_prop_enum_values. They return Option of static references, using copied to turn an Option of a reference to a slice into an Option of the slice itself. get_prop_property_types walks from the pattern to the prop to a nested property with the question mark operator and returns the registry types as a vector.

```mermaid
sequenceDiagram
participant V as Validator
participant A as get_prop_types
participant T as PATTERN_PROP_TYPES
V->>A: pattern and prop
A->>T: lookup
T-->>A: type names
A-->>V: Option of slice
```

## Tests and how the crate uses this file
Lines: 314-362
The tests check that known patterns such as table-view, form and canvas-2d are valid and an invented one is not, that categories match, that the base item-action props are accepted and an unknown one is not, and that the two tables PATTERN_TYPES and PATTERN_TO_CATEGORY contain exactly the same patterns in both directions.

The validator and the inline phase call these tables and accessors to check pattern props and to route event names. The shells reach them through re-exports. Those callers live elsewhere.
