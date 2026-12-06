## What this file is for
Lines: 1-57
This file holds the shared types for the patterns package: the vocabulary used to describe each pattern's props in the registry. It sits in the patterns folder of the TypeScript shell's core package and has one import, EventPayloadValue, taken with import type.

The long comment explains PropKind, a semantic marker that complements the structural types field. Consumers such as the Rust compiler's inline phase, the runtime's preprocess and the verifiers read the kind to decide whether a prop takes part in event renames and entity substitution. Without it they would fall back to name matching that drifts between implementations. The comment walks through each kind: event, event-list, event-map, entity, entry, skeleton and class-string.

## PropKind
Lines: 58-72
PROP_KINDS is an array of twelve string literals ended with as const. The as const assertion makes TypeScript infer the narrowest type, a readonly tuple of literals instead of string array. PropKind is then derived as the indexed access type of that tuple by number, which yields the union of its members. One list thus serves as both runtime data and compile-time type, and the two cannot drift apart.

## Nested schemas and payload fields
Lines: 74-153
PatternPropTypeSchema is a recursive interface. It has types, an optional kind, enumValues, items, mapValue and properties, and the last three refer back to the same interface. properties is a record whose values may be undefined, and the comment explains this honestly models JSON imports where TypeScript synthesizes absent keys on union arms. Other optional flags include cyclic, eventPayloadBrand, scenePos and drawableSlot.

PatternPayloadField describes one field of an emit or listen payload, with name, type, optional required and optional enumValues. PatternCallbackArg describes one positional callback parameter and may carry a nested schema. Both interfaces use optional members marked with a question mark.

```mermaid
classDiagram
PatternPropDef --> PatternPropTypeSchema : items
PatternPropDef --> PatternPayloadField : emitPayloadSchema
PatternPropDef --> PatternCallbackArg : callbackArgs
PatternCallbackArg --> PatternPropTypeSchema : schema
PatternPropTypeSchema --> PatternPropTypeSchema : items
```

## PatternPropDef
Lines: 155-329
PatternPropDef is the schema for one prop, emitted by the pattern-sync tool from a component's props interface. It has types, required, description and enumValues, plus synonyms and tier, where tier is a union of domain, presentation and internal.

Many fields tie the prop to the event circuit: kind, of, itemKind, changedBy, eventField, payloadFor and entityRowField. The comments explain each, for example payloadFor pairs an actionPayload prop with the sibling action prop so the generator can emit a dependent type instead of a shapeless json. cardinality is a union of record and collection and tells a consumer whether the entity inlet is a single row or a list.

Later fields declare what the registry JSON already carried but the type had omitted: mapValue, numericEnumValues, requiredFields, renderCallback, nonEmittable and nonAuthorable. Then come emitPayloadSchema, listenPayloadSchema and callbackArgs, and finally default, typed as EventPayloadValue, plus eventPayloadBrand.

## How the crate uses it
Lines: 329-329
The registry entries, the contract queries and the pattern-sync output are all typed with these interfaces. The runtime-contract module in the same folder reads kind, eventField, scenePos and drawableSlot from them. The registry entry type, PatternEntry, is defined in the index module, not here.
