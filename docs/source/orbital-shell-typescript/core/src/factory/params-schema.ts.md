## What this file is for
Lines: 1-38

This module turns a resolved FactorySignature into a JSON Schema that describes the parameters a factory call accepts. The header says the output is consumed by the tool-calling layer of the agent: it is passed to OpenAI's tool parameters with strict mode, so the model is masked to the schema and physically cannot emit unknown trait names, invented knob keys or out-of-set enum values. Every level sets additionalProperties to false, and descriptive metadata such as label, description and synonyms flows into description and extension keywords prefixed with x.

The imports bring in getAllPatternTypes from the prompt helpers, persistenceModeAllowsOverrides, the UI_SLOTS list, the EntityField type, NUM_WIDTH_TAGS, and the factory types FactoryConfigParam, FactoryParamValue, FactorySignature, FactoryTraitSignature, JsonSchema, JsonSchemaType and JsonValue from the sibling types file, which is defined elsewhere.

```mermaid
flowchart LR
A[signatureToParamsSchema] --> B[traitToOverrideSchema]
B --> C[knobToSchema]
C --> D[entityFieldToSchema]
A --> E[assertNoUnsatisfiableEnum]
```

## The top-level schema
Lines: 39-155

signatureToParamsSchema takes a signature and an optional options object that may carry a list of theme names. The comment says theme names are injected by the caller because core sits upstream of the UI package that owns the theme files and cannot read the file system. It first builds a sorted list of trait references of the form at-trait-dot-name. For each trait that is not imported, it removes the trait's own reference from the list, because a trait can never be its own content or sidebar slot, then calls traitToOverrideSchema and keeps the result when it is not null.

It then builds a properties object with entityName, pagePath, fields, traitOverrides, extraTraits, pages and theme. The traitOverrides property is an object with one entry per trait, or an empty closed object when there are none. When the signature has its own config knobs, a config property is added with one schema per knob. When persistence overrides are allowed, collection and persistence properties are added. The final schema is an object with additionalProperties false, and it is checked before it is returned.

Conditional spreads add optional parts only when they apply, so the schema never carries empty or undefined keys.

## Refusing unsatisfiable enums
Lines: 156-184

assertNoUnsatisfiableEnum is an exported recursive function that throws an Error when any enum in the schema is empty. The long comment explains that an empty enum permits nothing, so every value the model can produce is rejected, and each construct is still legal JSON Schema, which makes the bug invisible. The check is general instead of a second per-slot filter, because many candidate lists can narrow to nothing for some signature. It walks properties with Object.entries, builds a dotted path, and descends into items with a bracket suffix. Failing loudly at bake time is better than shipping a schema the compiler will always reject.

## Trait override schema
Lines: 185-298

traitToOverrideSchema returns null for a trait with no overridable knobs that is not rebindable. Otherwise it builds a config object with one schema per knob. A trait-typed knob is skipped when the set of selectable references is defined and empty, because the only candidate would be the trait itself; an undefined set means topology is unknown and keeps the free string form.

The linkedEntity property is added only for traits whose binding is marked rebindable. The listens property is built from the trait's transition events: when they exist, the triggers become an enum of them, and for a trait with zero transitions the listens property is omitted altogether. The returned object schema also offers name, events as a string map, optional listens and emitsScope with internal and external values.

## Knob schemas
Lines: 299-435

knobToSchema maps one FactoryConfigParam to a schema. It sets the base type through mapKnobType, an enum from enumValues, and then adds closed-registry enums for the knob types slot, pattern, trait and event. Each uses a self-consistency guard that skips the enum when the knob's own default is missing from the set, since an enum that forbids its own default is wrong by construction. A definer knob, whose value creates an event name rather than referencing one, is marked with an x-role of definer and left unpinned on purpose.

It then recurses into items and properties through entityFieldToSchema, passes the default through toJsonValue, and copies description, label, synonyms and tier to the extension keys.

A recursive function calling itself for nested shapes is the standard way to turn a tree of types into a tree of schemas.

## Entity fields, type mappers and defaults
Lines: 436-655

entityFieldToSchema handles one EntityField. A union field offers one closed shape per variant using oneOf. For other fields it maps the type, derives an enum from values for scalar kinds, recurses into array items, and projects a struct's properties with a required list so a wrong field name is rejected at fill time. isEnumLeaf is a type guard that keeps only strings, numbers and booleans.

mapKnobType and the exported mapEntityFieldType are switch statements mapping type tags to JSON Schema types. Reference tags such as trait, slot, pattern, icon, asset and event map to string, object-like tags map to object, and polymorphic tags such as node, json and unknown map to null so no type is claimed. The comments explain past bugs where string tags were mis-emitted as object.

toJsonValue converts the union of the two JSON-shaped types the signature carries into a plain JsonValue. It maps non-finite numbers to null, recurses through arrays with map, and copies objects entry by entry, avoiding the unknown type.

```mermaid
flowchart LR
A[knob type tag] --> B[mapKnobType]
B --> C[JsonSchemaType]
D[field type tag] --> E[mapEntityFieldType]
E --> C
```

## Shared schemas
Lines: 656-835

ENTITY_FIELD_BASE_PROPS holds the properties every field shares. SCALAR_FIELD_TYPES lists the scalar type tags, including the semantic domains, with the comment explaining that without them a factory hit could not express an email field. Seven branch schemas, for scalar, enum, relation, array, object, union and tuple fields, each pin the type to a literal and list their required slots. ENTITY_FIELD_BRANCHES collects them.

ENTITY_FIELD_SCHEMA is the exported schema. It has an id, a oneOf over the branches, and a defs entry whose branches drop the name requirement so the schema can refer to nested fields by reference. EXTRA_TRAIT_SCHEMA and PAGE_OVERRIDE_SCHEMA describe entries for extra traits and page overrides.

The factory index re-exports ENTITY_FIELD_SCHEMA, signatureToParamsSchema and assertNoUnsatisfiableEnum. The tool-calling layer of the agent uses the generated schema, as the header says, and it lives outside this file.
