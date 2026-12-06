## What this file is for
Lines: 1-38
This module provides entity state snapshots for debugging. It does not own any entity data: a provider function is registered from outside, and these functions read through it. It imports FieldValue and EntityRow from core as types.

EntityState has an id, a type, a record of fields and a last-updated time. RuntimeEntity has an id, a type and a data record. PersistentEntityInfo has a loaded flag and a count. EntitySnapshot gathers the entity list, a timestamp, a total count, singleton rows by name, runtime entities and persistent info by type. Interfaces describe plain data, so a snapshot can be serialized and shown in a panel.

## The provider
Lines: 39-50
EntityProvider is a function type returning an array of EntityState. A module-level let variable holds the current provider or null. setEntityProvider assigns it and clearEntityProvider resets it. Module state like this acts as a single shared slot for the page.

```mermaid
flowchart LR
A[setEntityProvider] --> B[entityProvider slot]
B --> C[getEntitySnapshot]
B --> D[getEntityById]
B --> E[getEntitiesByType]
```

## Reading entities
Lines: 51-81
getEntitySnapshot returns null when there is no provider. Otherwise it calls the provider, and builds a snapshot with the current time and a count. The runtime list is made by mapping each entity's fields to a data field. The singletons and persistent records are empty objects here, so this file does not fill them. getEntityById uses find and returns undefined when none matches or when there is no provider. getEntitiesByType filters, and returns an empty array without a provider.

Returning null, undefined or an empty array when nothing is registered lets a debug panel render without checking a flag. A debug panel and the runtime wiring that calls setEntityProvider are defined elsewhere.
