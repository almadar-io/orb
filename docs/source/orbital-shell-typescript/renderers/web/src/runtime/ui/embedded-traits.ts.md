## What this file is for
Lines: 1-27

This file is a static analysis pass that finds which traits other traits embed by name. The header says it walks every trait's transition effects looking for render-ui patterns whose tree contains string literals starting with at-trait-dot, and returns the set of referenced trait names. OrbPreview uses it to route server effects: when an embedded trait's render-ui arrives, only that trait's sidecar is updated and the slot is left to the sibling layout that embeds it, which mirrors the compiled path's codegen. The walker is described as a structural twin of an event renaming function in the runtime's reference resolver.

The imports are types only from the core package: OrbitalDefinition, OrbitalSchema, RuntimeValue, SExpr, Trait, TraitRef, Transition and TraitTick. A constant TRAIT_BINDING_PREFIX holds the at-trait-dot string.

## Walking values
Lines: 28-48

collectTraitRefsFromValue takes a RuntimeValue and a Set that it fills, and returns nothing. It is recursive. Null and undefined stop. A string that starts with the prefix has the prefix sliced off, cut at the next dot if any, and a non-empty trait name is added to the set. An array recurses into each item. Any other object recurses over Object.values after a cast to a record. Writing results into a passed-in Set avoids building and merging intermediate collections.

## Walking effects
Lines: 50-67

collectTraitRefsFromEffects takes a readonly array of SExpr, which may be undefined, and the same set. S-expressions are arrays whose first element is the operator. It skips non-arrays. A render-ui effect with at least three elements has its third element, the pattern tree, passed to the value walker, and then the loop continues. Any other effect loops over its arguments from index one, recursing into array arguments as nested effects and scanning the rest as values. This finds render-ui calls nested inside guards or other operators.

```mermaid
flowchart LR
A[collectEmbeddedTraits] --> B[collectTraitRefsFromEffects]
B --> C[collectTraitRefsFromValue]
A --> C
```

## Collecting across a schema
Lines: 69-110

collectEmbeddedTraits takes a schema that may be undefined or null and returns a ReadonlySet of names. For each orbital it loops over trait references, skipping non-objects. A reference may carry a resolved trait in an underscore-resolved field, typed through an intersection with an optional property. The target is that resolved trait when it is an object, else the reference cast to Trait.

The long comment explains a bug that shaped the code: composition places at-trait references in the wrapper's own config at the call site, while the resolved config is only the atom's declared schema, so scanning the target config alone missed nested references. The function therefore scans the wrapper's config when the reference is not a string and has a config, then the target's config.

It then scans every transition's effects, the trait's initial effects, and every tick's effects, using Array.isArray checks as guards against missing arrays. The set is returned.

```mermaid
sequenceDiagram
participant OrbPreview
participant collectEmbeddedTraits
participant Walkers
OrbPreview->>collectEmbeddedTraits: schema
collectEmbeddedTraits->>Walkers: config, transitions, ticks
Walkers->>OrbPreview: set of trait names
```

The ui index re-exports collectEmbeddedTraits. The other two functions are exported from the file for direct use.
