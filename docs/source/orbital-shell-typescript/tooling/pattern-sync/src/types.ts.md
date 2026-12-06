## What this file is for
Lines: 1-48
This file holds the shared type definitions of the pattern-sync tool. It contains no runtime code: only interfaces and type aliases that describe what the extractor reads from React component sources and what the writer puts into the pattern registry. It sits at the bottom of the tool, and the scanner, parser and writer, all defined elsewhere, import from it.

The first export is ExtractedPropKind, a union of string literals. Each literal is a semantic marker layered over a prop's structural type: event, event-ref, event-listen, event-list, event-map, callback, entity, field-ref, text, entry and skeleton. The long comment explains the event kinds in detail, including that a render-prop which returns a value never gets a kind. A string-literal union is how TypeScript models a closed vocabulary, and the compiler rejects any other string.

## Payload fields, callback args and the recursive schema
Lines: 49-257
ExtractedPayloadField describes one field of an event payload with a name, a type string and a required flag. Optional fields carry the event kind, a payloadFor pairing, a nested schema, enumeration values and a typeWhen list. PayloadTypeWhen is one condition of that list, mirroring a Rust type in the core crate and a TypeScript type in the core package, both defined elsewhere.

ExtractedCallbackArg describes one positional argument of a React callback prop. PropTypeSchema is the central recursive type. Its items field is itself a PropTypeSchema, and properties is a Record from key to PropTypeSchema, so arrays and objects of any depth are expressed. A recursive interface refers to itself by name, which TypeScript allows for object types.

Most of its optional fields are type-identity markers: nullable, dateLike, scenePos, drawableSlot, controlValue, eventPayloadBrand and jsonValueBrand. Others describe unions and maps: variants with a discriminator for tagged unions, mapValue and mapKeyEnum for maps, tupleItems for tuples, and cyclic with cyclicTypeName for self-referential interfaces. The comments record the generator bug that each field fixes. The design rule they repeat is to derive facts from type identity, not from names.

```mermaid
classDiagram
PropTypeSchema --> PropTypeSchema : items
PropTypeSchema --> PropTypeSchema : properties
PropTypeSchema --> PropTypeSchema : variants
ExtractedPayloadField --> PropTypeSchema : schema
ExtractedCallbackArg --> PropTypeSchema : schema
```

## PropDecoder and ExtractedProp
Lines: 258-459
PropDecoder names a typed decoder and the package it comes from. ExtractedProp is one prop pulled from a component's props interface. It repeats many of the PropTypeSchema markers at the top level, and adds fields that only make sense on a prop: kind, eventField for event lists, payloadFor and changedBy pairings, itemKind for array elements, entityRowField, cardinality, requiredFields, emitPayloadSchema, listenPayloadSchema and callbackArgs.

Flags such as renderCallback, nonEmittable and nonAuthorable tell the factory generator to skip a prop that cannot become a bus event or a .lolo knob. Fields default, example, synonyms and tier come from destructuring defaults and JSDoc tags. The cardinality field uses an inline literal union of record and collection.

## Tiers, families and default values
Lines: 460-496
PropTier, UiFamily, UiTier and PatternDimension are small string-literal unions for the facing of a prop, the storybook family, the atomic tier and the 2d or 3d dimension. ExtractedDefaultValue is a recursive type alias: a default is a string, number, boolean, null, an array of defaults, or an object whose values are defaults. It mirrors a type in the core package, so a default round-trips through JSON. ExtractedEvent describes one emitted event with its trigger and payload shape.

## ParsedComponent and PatternEntry
Lines: 497-697
ParsedComponent is what the parser returns for one component: its path, name, props interface name, props, description, events, level, and component-level JSDoc facts such as capabilities, fieldsContract, layoutOnly, minUsableWidth, forwardsA11y and accessibleName.

PatternEntry is one row of the registry. It repeats the prop fields inside an inline Record type for propsSchema, adds geometry for icon drawing, the source file, the family, tier and dimension, and the derived booleans drawable and drawHost, which come from type identity and are read by the validator and the slot renderer. MappingEntry maps a component to an import path. EventContractEntry lists what a component emits and requires.

## SyncReport and how the crate uses these types
Lines: 698-720
SyncReport summarizes a run: counts scanned by tier and client, and the registry, mapping and contract lists of added, updated, unchanged and orphaned names. The scanner produces files, the parser fills ParsedComponent and ExtractedProp, and the writer turns them into PatternEntry rows and a SyncReport. This file defines only shapes, so any change to the registry format starts here.
