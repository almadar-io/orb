## What this file is for
Lines: 1-16

This file holds one function, rehydrateKnobDefs, in the factory folder of the TypeScript core package. A factory signature catalog can be sent in a compact form: instead of repeating each config knob inside every trait, the catalog keeps one table of knob definitions, called knobDefs, and each trait carries a list of numeric indexes into it, called overridableConfigKeyRefs. This function expands those indexes back into full knob objects.

The doc comment gives the rules. It works in place and drops the wire-only refs. It must be called right after a catalog is parsed and before any consumer sees it, so no consumer reads a half-converted signature. A catalog without knobDefs is returned untouched, which keeps old catalogs that carry knobs inline working. A missing or out-of-range index is skipped instead of throwing, so a truncated table gives fewer knobs rather than breaking every consumer.

The only import is the types FactoryConfigParam and FactorySignatureCatalog, from the types file defined elsewhere.

```mermaid
flowchart LR
A[knobDefs table] --> B[rehydrateKnobDefs]
C[overridableConfigKeyRefs] --> B
B --> D[overridableConfigKeys]
```

## Rehydrating traits and orbital config
Lines: 17-53

The function reads the table and returns the catalog at once when the table is absent or empty. Otherwise it loops over each signature and each of its traits, using the nullish coalescing operator to treat a missing trait list as empty. For a trait with refs it builds a list of knobs by looking up each index in the table and keeping those that exist.

The trait is read-only in the declared types, so the function casts it to a local shape with mutable fields, assigns the new overridableConfigKeys, and removes the refs with delete. This is a deliberate escape from readonly: a type assertion tells the compiler to trust the new shape.

After the traits, the same is done for the signature's own configRefs, which hold orbital-level config knobs from the same table. The result is assigned to config and the refs are deleted. The function then returns the catalog itself, which was mutated.

The factory index re-exports this function, and callers that parse a signature catalog call it before use. Those callers are defined elsewhere.
