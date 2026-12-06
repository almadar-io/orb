## What this file is for
Lines: 1-31

This file holds shared type definitions for the dual execution model, where both the Builder preview and compiled shells run the same rendering code. The header says these types define the contract between server and client for effect execution. It is all types: after compilation the file produces no run-time code.

The import is type-only from the core package: EntityRow, FieldValue, UISlot and PatternConfig. The file re-exports UISlot and PatternConfig with export type, so consumers can take them from here. ClientEffect is a union of three tuple types. A tuple is an array with fixed length and typed positions. The render-ui form holds a string slot name and a PatternConfig or null. The navigate form holds a path and an optional record of parameters, marked with a question mark after the tuple element. The emit form holds an event name and an optional FieldValue. The first element is a string literal that tells the forms apart, which makes the union discriminated: checking the first element narrows the rest.

```mermaid
flowchart LR
A[ClientEffect] --> B[render-ui]
A --> C[navigate]
A --> D[emit]
```

## Mapped patterns and the executor config
Lines: 33-90

MappedPattern is a resolved pattern with the component name, its import path, a category and validated props, the data coming from a component-mapping file. ClientEffectExecutorConfig supplies implementations for each effect type. renderToSlot takes a slot name and a pattern or null and serves render-ui. navigate takes a path and optional params. eventBus is an object with one emit function that serves emit effects. The optional data field maps entity names to arrays of rows, for components that read fetched data, and onComplete is an optional callback after all effects run. Passing an object of functions in this way is dependency injection: the executor needs no knowledge of how slots, routing or the bus work.

## Slot definitions
Lines: 92-119

SlotType is the union inline or portal. SlotDefinition has a name of type UISlot, a type, an optional portalTarget with the default document.body noted in a comment, an optional zIndex, and an optional notification flag. The comment explains that a notification surface such as a toast shows an embedded trait's render in the slot itself, while every other slot's render of an embedded trait is its frame content.

## Data resolution
Lines: 121-152

DataContext lists data sources in priority order: server-provided fetchedData first, then an in-memory entityStore object with a getRecords function that suits Builder previews, and a querySingleton with a getFilters function. DataResolution is the result: an array of rows, a loading flag and an optional Error. Optional members let a caller supply only the sources it has.

The renderer index re-exports most of these types, and the pattern resolver, the client effect executor and the slot definitions in the lib folder use them. Their implementations are defined in other files.

```mermaid
flowchart LR
A[renderer-types] --> B[client effect executor]
A --> C[slot-definitions]
A --> D[data resolver]
```
