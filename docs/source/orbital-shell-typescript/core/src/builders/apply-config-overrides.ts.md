## What this file is for
Lines: 1-20

This module sits in the builders folder of the TypeScript core package and holds one public function, applyTraitConfigOverrides. Its header says it is pure and returns a new schema. Config-driven preview surfaces use it, namely the playground property inspector and the verify config sweep, to render a behavior with different config values without recompiling. The override is written onto the matching trait, then the schema is re-registered and re-rendered.

The header also explains the two shapes a trait can take. A resolved, inlined trait keeps its config as the declared schema, an object of field names to declarations with a default, so an override patches each field's default. A trait that carries call-site value config, a reference with a config, gets the values merged directly.

The imports are type-only for OrbitalSchema, TraitRef, TraitConfig and ConfigFieldDeclaration, plus two real functions from the trait types, isInlineTrait and mergeCallSiteConfigOverrides, both defined elsewhere.

## Patching one trait
Lines: 21-42

overrideTrait takes a trait of type Exclude of TraitRef and string, which means the trait reference union with the plain string form removed, and a values object. It branches with isInlineTrait, a type guard. For an inline trait it copies the declared config with spread, loops over Object.entries of the values, and for each field that the trait actually declares replaces the declaration with a copy whose default is the new value. A field not declared is skipped, so overrides never invent config. For the reference form it returns a copy with the config merged by mergeCallSiteConfigOverrides.

traitIdentity returns the trait's name when set, otherwise its ref, using the in operator to check that the property exists. The return type includes undefined for a trait with neither.

Spread syntax creates a shallow copy, so the original schema and trait are never mutated.

```mermaid
flowchart LR
A[overrideTrait] --> B[isInlineTrait]
A --> C[mergeCallSiteConfigOverrides]
D[traitIdentity] --> E[applyTraitConfigOverrides]
A --> E
```

## The public function and its use
Lines: 43-66

applyTraitConfigOverrides takes a schema and a readonly record of trait identity to config values. It returns the same schema object when the overrides are empty. Otherwise it builds a new schema by mapping over orbitals and then over each orbital's traits. A string trait is returned as is. Otherwise it computes the identity, looks up the values, and calls overrideTrait when there are some.

The same call shape appears again in the builders index, which re-exports this function, and in the main builders module. The preview and verification surfaces named in the header are defined elsewhere.
