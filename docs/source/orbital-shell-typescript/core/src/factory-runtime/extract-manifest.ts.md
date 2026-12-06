## What this file is for
Lines: 1-20

This module derives a typed manifest of parameters from a resolved orb, one entry per orbital. The header says it is pure data to data, with no input or output and no behavior-specific branching. The manifest tells a caller which parameters an orbital accepts and which trait names can be overridden.

The imports are types from the types index, a value import of persistenceModeAllowsOverrides, the orbitalTouchesOwnRecord function from the data-bearing module, and the OrbitalParamsManifest and ParamFieldDescriptor types from the manifest-types file, defined elsewhere.

## The static parameter list
Lines: 21-61

STATIC_PARAM_FIELDS is a readonly array of ParamFieldDescriptor values, each with a name, a type written as text and a description. The seven entries are fields, pagePath, persistence, entityName, collection, traitOverrides and config. The descriptions state the rules, for example that entityName is PascalCase singular, and that traitOverrides mirrors the language's native trait composition surface except for effects, which an atom owns. The array ends with as const, which makes the literal values read-only and keeps their exact types.

```mermaid
flowchart LR
A[STATIC_PARAM_FIELDS] --> B[paramFieldsFor]
B --> C[extractManifest]
D[splitTraits] --> C
E[declaredConfigKeys] --> C
```

## Helpers
Lines: 62-120

SplitTraits is an interface of two readonly name lists. entityPersistence returns an entity's persistence mode only when the entity is a non-null object without an extends key, using the in operator, and otherwise undefined. declaredConfigKeys returns the sorted keys of a declared config, or undefined when there are none.

paramFieldsFor returns the descriptors an orbital actually accepts. It computes whether persistence overrides are allowed through persistenceModeAllowsOverrides, which takes the persistence mode and whether the orbital touches its own record, and whether the orbital has its own config knobs. It then filters the static list: persistence and collection are dropped when overrides are not allowed, and config is dropped when the orbital has no knobs. The first parameter is unused and starts with an underscore to say so.

splitTraits loops over an orbital's traits, skipping non-objects and traits without a string name. A trait with a string ref goes into the reference names list and any other goes into the inline names list.

## The extraction function
Lines: 121-137

extractManifest maps each orbital of the orb to a manifest object holding the organism name, which is the orb's name, the orbital name, the param fields, the reference trait names, the inline trait names and, only when the orbital declares config, its config keys, added by a conditional spread. It returns a readonly array. The same orbital manifest type is consumed by validateOrbitalFactoryParams and applyParamsToWholeOrb in sibling files, and the factory runtime index re-exports extractManifest and paramFieldsFor.
