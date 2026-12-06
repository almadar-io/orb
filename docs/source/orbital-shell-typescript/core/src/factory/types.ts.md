## What this file is for
Lines: 1-83

This file holds the shared types of the factory folder in the TypeScript core package: a minimal JSON Schema model, the shapes of a factory signature and its parts, the catalog that stores signatures, and the call site that records one factory invocation. It contains no runtime code. The imports are type-only: EntityPersistence, EntityField, RelationConfig, TraitReference, TraitOverlayEntry and JsonValue, and the file re-exports EntityPersistence and JsonValue with export type.

JsonSchema is a recursive interface, intentionally narrow, covering only the keywords the signature-to-schema generator emits and that OpenAI strict mode consumes: type, description, properties, required, additionalProperties, items, enum, const, oneOf, anyOf, allOf, if, then, else, default, ref and defs, plus extension keys x-synonyms, x-label, x-tier and x-role. Optional properties that hold the interface itself make the type recursive. JsonSchemaType is a union of seven string literals.

```mermaid
flowchart LR
A[JsonSchema] --> B[JsonSchemaType]
A -->|properties items| A
```

## Signature building blocks
Lines: 84-243

SchemaFieldType is a union of the field type tags the extractor lifts from the resolved orb program. FactorySignatureEntityField has a name, type and required flag with optional intrinsic, description, synonyms, enum values and relation config. FactoryEntitySignature holds the canonical entity name, its fields, persistence and an optional dataBearing flag.

FactoryConfigParam describes one overridable config knob, lifted from the config block of a lolo file: a key, an optional entityRef flag, a free-form type string, a default of type FactoryParamValue, a label that is rendered verbatim, a description, enum values, items and properties schemas, synonyms and a tier. The comments explain that the label is never manipulated by the questionnaire.

FactoryConfigTier is a union of domain, policy, infra, presentation and internal, with a doc comment defining each. The comment stresses the tier is source-tagged and never inferred by a consumer.

## Trait, event and page signatures
Lines: 244-387

FactoryTraitSignature describes one trait a factory composes. It carries the name, an optional ref to the upstream atom, importedFrom, emitted and listened event keys, optional transitionEvents, event renames, structured events, overridableConfigKeys, and overridableConfigKeyRefs, which is wire format only and explained at length: of 113,848 knob instances only 16,067 were distinct, so a catalog can store a table of knob definitions and each trait holds indexes into it. Rehydration substitutes shared references, which cuts heap as well as disk.

Further optional fields hold capabilities, the linkedEntity binding, an entityRebindable flag with an entityContract of required and provided fields, an effectRow, binding description text, effectEntityRefs, and definerKnobs. Comments say that absence of a topology field means unknown in an older catalog, and an empty transitionEvents list means the trait is render-only.

FactoryEventSignature describes one event with a direction of emit or listen and optional description, synonyms and tier. FactoryPageSignature has a name, default path and primary entity.

## Signatures and exposure
Lines: 388-509

FactoryExposure is a union of app, experience, palette, both and internal, naming which coordinator surface may see an entry. FactoryProvenance is generated, authored or promoted.

FactorySignature collects an organism, orbital, tier, factory path, entities, traits, pages, event unions, optional orbital-level config and its wire-format configRefs, an optional paramsSchema of type JsonSchema, exposure, provenance, a substrateSignature hash, readiness flags factoryReady and sourceValid with matching error lists. The comments explain which pattern-sync steps stamp each of these and that older catalogs may lack them, so consumers fall back.

## Catalog, call site and values
Lines: 510-618

FactorySignatureCatalog holds a generated-from version stamp, a sorted readonly array of signatures, optional themeNames carried once for the catalog, and the optional knobDefs table. The comment explains theme names are injected because core is upstream of the UI package that owns the theme files.

FactoryCallSite records one invocation: organism, orbital, an optional orbitalName for when the plan's name differs, a factory path and params. FactoryCallSiteParams lists the typed override surface: entityName, entityFields, persistence, collection, pagePaths, theme, traitOverrides keyed by trait name with TraitOverlayEntry values, and extraTraits.

FactoryParamValue is a recursive type alias: a string, number, boolean, a readonly array of itself, or an object whose values are itself. A recursive alias like this describes any JSON-like value without using unknown or any.

The sibling files use these types throughout: params-schema reads signatures and writes a JsonSchema, knob-defs rehydrates the catalog, and the questions and mutate files read call sites and knobs. The factory index re-exports the names.
