## What this file is for
Lines: 1-10

This file holds two interfaces that describe the parameter surface of a generated per-orbital factory. Its header says they were previously defined inline in each generated dispatch file and were lifted into core so the factory runtime can import them without a circular dependency on generated code. It has no imports and no logic.

## The two interfaces
Lines: 11-31

ParamFieldDescriptor is an interface with three string fields: name, type and description. It describes one accepted parameter, and the type is given as text for display.

OrbitalParamsManifest is the manifest for one orbital. It has the organism name, the orbital name, a readonly array of param field descriptors, a readonly array of reference trait names that can be overridden, and a readonly array of inline trait names. The last field, configKeys, is optional, marked with a question mark. The comment says it is present only when the orbital declares at least one knob of its own, and that its absence means config is not a valid top-level parameter for that orbital.

Readonly arrays in an interface mean consumers can read the lists but cannot push to them through that type.

```mermaid
classDiagram
class OrbitalParamsManifest
class ParamFieldDescriptor
OrbitalParamsManifest --> ParamFieldDescriptor : paramFields
```

## How the crate uses it
Lines: 31-31

extractManifest builds values of this type, and validateOrbitalFactoryParams and applyParamsToWholeOrb read them. All of these sit in sibling files, and the factory runtime index re-exports both interfaces.
