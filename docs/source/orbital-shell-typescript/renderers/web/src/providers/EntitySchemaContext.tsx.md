## What this file is for
Lines: 1-11
This file provides the kernel's answer to which orbital owns each trait on the page. The header notes that it is not a data store: entity rows flow through the state machine's payload data binding and land on the rendering component's entity prop. It imports React, createContext and useContext.

## Value type, context and provider props
Lines: 13-23
EntitySchemaContextValue has one member, orbitalsByTrait, a ReadonlyMap from trait name to owning-orbital name, described as the kernel's page circuit answer that scopes each slot's events. EntitySchemaContext is created with a default of null. EntitySchemaProviderProps holds the map and children. The readonly map type means consumers cannot modify what the provider holds.

```mermaid
classDiagram
EntitySchemaProviderProps --> EntitySchemaContextValue : builds
EntitySchemaContextValue --> ReadonlyMap : orbitalsByTrait
```

## EntitySchemaProvider
Lines: 25-36
The provider is a function component that wraps the map in an object with React.useMemo keyed on the map, so the context value keeps its identity until the map changes, and consumers do not re-render needlessly. It returns the context's Provider around the children. The return type is React.ReactElement.

## Hooks and how the crate uses it
Lines: 38-51
useEntitySchema reads the context and throws an Error if it is null, telling the developer that the hook must be used within the provider. Throwing early turns a missing provider into a clear failure. useEntitySchemaOptional returns the context value or null, and its comment says UISlotRenderer may render outside a provider in compiled mode. The provider is also the default export. OrbPreview's TraitInitializer builds the map from the page circuit and provides it, and the runtime index re-exports these names. The slot renderer that reads the map is defined elsewhere.

```mermaid
flowchart LR
A[TraitInitializer] --> B[EntitySchemaProvider]
B --> C[useEntitySchema]
B --> D[useEntitySchemaOptional]
```
