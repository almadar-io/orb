## What this file is for
Lines: 1-65
This file defines the trait types of the language: a trait is a reusable behavioral module with a state machine. The header calls it self-contained, importing only from local orbital types. It imports Zod, the identity ids, the state machine, effect, entity, expression and field modules, JsonValueSchema and the generated DispatchMode type.

The file starts with the trait config value. TraitConfigValue is a recursive union of string, number, boolean, null, a readonly array of itself and a TraitConfigObject. TraitConfigObject is an object with a readonly index signature, and TraitConfig is its alias. A recursive type alias can refer to itself inside an array or an object. TraitConfigValueSchema uses z.lazy so the schema can name itself, and TraitConfigSchema is a z.record of it. The comment says call-site config blocks are how molecules parameterize imported atoms, and an atom's render-ui reads values back through @config bindings.

## Call-site config entries
Lines: 66-216
CallSiteConfigEntry is either a plain wiring value or a fully annotated ConfigFieldDeclaration, and CallSiteConfig is a readonly record of entries. The next functions discriminate between the two forms.

isCallSiteConfigDeclaration is a type guard. It requires a non-null, non-array object with a string type key and a default key. The comment gives the reason for requiring default: a render-ui value object like one with type tabs also carries a type key but has no default, and treating it as a declaration once broke the Rust serde parse. isConfigRedeclaration, a twin of a Rust function, says whether an entry redeclares a knob: it is a declaration whose type is not unknown, or that carries metadata, and it is not a wired value. isConfigFieldSchema is broader, accepting a type plus either a default or one of the metadata keys listed in CONFIG_DECLARATION_META_KEYS. That constant uses as const so some can check keys.

normalizeCallSiteConfigToValues walks Object.entries of a config, takes entry.default for schema entries and the entry itself otherwise, drops undefined values, and returns undefined when nothing remains. The comment notes it lives here because the interpreter and the render substrate share it. mergeCallSiteConfigOverrides builds a record where every entry is a ConfigFieldDeclaration, wrapping bare values as type unknown with a default and folding overrides into an existing declaration's default with spread syntax.

```mermaid
flowchart LR
A[Config entry] --> B[isCallSiteConfigDeclaration]
A --> C[isConfigFieldSchema]
C --> D[normalizeCallSiteConfigToValues]
A --> E[mergeCallSiteConfigOverrides]
```

## Reference and secret knobs
Lines: 217-334
REFERENCE_CONFIG_TYPES lists entity, trait and event, and isReferenceConfigType narrows a string to that union. A knob of those types holds a reference, so the stamp records the target's id and readers resolve the current name by id. The cast to a readonly string array before includes is needed because includes on a tuple of literals will not accept a plain string.

SECRET_CONFIG_TYPES holds secret, and maskSecretConfigValues returns a copy of values where each secret-declared string is shown as four bullet characters plus its last four characters, or four bullets for short values. canonicalizeUnboundTraitOverride turns the string none into null for trait-typed knobs, a rule the comment attributes to an owner ruling and mirrors a compiler function. overrideDeclaredKnobs folds override values onto declared knobs and throws an Error naming ORB_O_CONFIG_UNKNOWN_KEY if a key is not declared.

## Declared config fields
Lines: 335-456
ConfigFieldDeclaration is a long object type with readonly fields: type, default, refId, required, label, description, tier, values, synonyms, items, properties, and several provenance fields such as forwardedFrom, nestedForwardedFrom and payloadFor that the resolver stamps so dead-knob checks still work on resolved schemas. Also projectedFrom, record and wired. ConfigFieldItemsDeclaration describes array items recursively. Their schemas follow, using z.lazy for recursion and annotated with z.ZodType so the compiler checks them. DeclaredTraitConfig is a readonly record of declarations keyed by name.

## Trait data entities, ticks and events
Lines: 457-780
TraitFieldType is a union of string literals, plus TypeVariable. TRAIT_FIELD_TYPES is an array of the same literals followed by satisfies readonly TraitFieldType[]. satisfies checks the array against the type without widening it. The comment explains why: two inline copies of the list had drifted from the type twice. TraitEntityField and TraitEntityFieldSchema, TraitDataEntity and its schema follow.

TraitTick has a name, a priority, an interval that may be a string or number, flags such as runsInBackground and whileVisible, a guard, a non-empty effects list and emitted events. DURATION_INTERVAL and CRON_INTERVAL are regular expressions. TickIntervalSchema accepts the literal frame, a positive number, or a string that passes a refine check against either regex. A comment records a bug: the older schema rejected cron and duration ticks that the kernel already ran.

EventScope is internal or external. EventPayloadField is an alias of PayloadField. TraitEventContract describes an emitted event with a description, tier, a definerKnob, a scopeOverridden flag, payload schema and scope. CONFIG_REF_EVENT_PATTERN matches a reference of the form @config.knob. configRefEventKnob slices the prefix. resolveConfigRefEventName returns a result object with ok true and a value, or ok false and an error that is one of unknown-knob, not-string or no-default. Returning a tagged result object is the error handling style here. TraitEventContractSchema validates the event name with a regex.

```mermaid
flowchart LR
A[Trait] --> B[TraitTick]
A --> C[TraitEventContract]
A --> D[TraitDataEntity]
A --> E[DeclaredTraitConfig]
```

## Listen sources
Lines: 805-900
ListenSource is a discriminated union on kind: any, trait or orbital, each with optional id twins. ListenSourceSchema is the z.union of three objects. splitEventAddress splits a string on dots. One part is a bare event, two parts give a trait or the wildcard star as source, and more parts give an orbital name from the leading parts, a trait and the event. joinEventAddress does the inverse with a switch over source.kind and template strings. The comment says splitEventAddress mirrors a Rust function.

TraitEventListener begins at line 896 and its remaining fields continue in the second part of the file.

## Listener fields and schema
Lines: 901-970
The rest of TraitEventListener has triggers, optional description, synonyms, tier, guard, scope, a payloadMapping record of S-expressions for the with block, a key expression for per-row delivery and a source. TraitEventListenerSchema validates it. RequiredField and RequiredFieldSchema describe a field a trait requires from its linked entity.

## Trait references
Lines: 971-1176
TraitReference treats a trait reference as a function call. The ref names an imported trait and sibling fields are arguments: linkedEntity to rebind the entity, name to rename the trait, events to rename event keys, typeArgs, fields for entity field renames, config overrides, listens to replace the imported list, emitsScope, and an effects record that replaces the effects of matching transitions. Comments label them by the phase that introduced them. A private-looking _resolved field carries the resolved trait from the preprocessor and never appears in a .orb file.

TraitReferenceObjectSchema is a z.object of all fields. Its config accepts a union with the declaration schema tried first. TraitReferenceSchema adds a refine step rejecting empty event names, with a comment calling it belt-and-braces. TraitRef is a union of a string, a TraitReference and a full Trait. The note says TraitRefSchema is defined later to avoid a forward reference.

## UI bindings and the Trait type
Lines: 1177-1434
PresentationType and TraitUIBinding describe per-state presentations such as modal or drawer. TraitUIBindingSchema validates them with PatternObjectSchema.

EntityFieldContract has requires and provides lists, inferred by the lowerer for rebindable traits. EffectSite is transition or tick. EffectUse records one effect kind and its resource, and EffectRow is an array of them. The comment explains the point: a trait's type used to say nothing about its effects. DispatchMode is re-exported with export type, and DispatchModeSchema lists three spellings. TraitDispatchMode is client, optimistic or server.

Trait is the main type. It has id, name, descriptions, rebindable flags and contract, effectRow, dispatch, linkedEntity, id side maps entityRefIds and traitEmbedIds, required fields, data entities, stateMachine, initial effects, ticks, emits, listens, an events rename map, ui, config, provenance fields and typeParams.

```mermaid
classDiagram
Trait --> StateMachine : stateMachine
Trait --> TraitTick : ticks
Trait --> TraitEventContract : emits
Trait --> TraitEventListener : listens
Trait --> DeclaredTraitConfig : config
```

## Provenance, the schema and helpers
Lines: 1435-1654
SourceBehaviorMetadata and SourceDeclarationMetadata record where a trait was cloned from and have schemas. TraitTypeParamDef describes a declared type parameter with a kind and default. TraitSchema validates every Trait field.

TraitRefSchema is defined after TraitSchema and is a union of a non-empty string, TraitReferenceSchema and TraitSchema. A long comment records a past bug: a hand-rolled narrower copy of the reference schema stripped fields such as listens, ids and effects, because z.object drops undeclared keys, so the interpreted path could not wire what the compiled path did.

The helper functions are isInlineTrait, which checks for name and no ref, getTraitName, getTraitConfig and normalizeTraitRef, each branching over the three reference forms. TraitInput and TraitReferenceInput are z.input types, and OrbitalTraitRef and OrbitalTraitRefSchema are compatibility aliases. The barrel file index.ts re-exports almost all of this, and orbital.ts imports the trait types, schemas and merge helpers.

```mermaid
flowchart LR
A[TraitRef] --> B[string]
A --> C[TraitReference]
A --> D[Trait]
```
