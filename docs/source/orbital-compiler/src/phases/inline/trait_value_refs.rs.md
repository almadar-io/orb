## What this file is for
Lines: 1-28
This module resolves behavior value literals in the schema. A trait value is an object with behavior and trait keys, and an orbital value is an object with behavior and orbital keys. Every trait value must name a trait of an installed behavior, and every orbital value an orbital, using the loader's own resolution, the same one that uses takes. A resolved behavior name is rewritten to the owning package prefix, a slash and the name. A workspace relative spec starting with ./ is left as written. The module also rejects an unquote call that is outside a quasiquote body.

The imports include InlineError from the parent module, the ExternalOrbitalLoader and ImportChain from the crate's loader, and value helpers from orbital_core_base. The private struct Pass holds a mutable borrow of the loader, a borrowed chain, an optional source path, and a cache HashMap of resolved results. The lifetime parameter a ties all the borrows together so Pass cannot outlive what it borrows.

## The Member enum
Lines: 30-46
Member is an enum with variants Trait, Orbital and Whole, naming what a value refers to inside its behavior. Whole stands for a plain behavior reference. The impl block has literal, which matches on self and returns text such as the behavior, then traits or orbitals, then the name. The same function gives a cache key and an error message.

## The top level walk
Lines: 48-124
resolve_trait_value_refs is visible to the crate. It creates a Pass and loops over orbitals, building path strings like orbitals[Name] for error reports. A match on the EntityRef enum handles inline entities, extending entities, and references, where nothing is done. Entity field defaults are visited through the field method.

For traits it matches TraitReference. For an inline trait, Arc::make_mut gives write access to a shared definition. It visits each transition guard and effect, each tick guard and effect, and each config default. enumerate gives the index for the path. For a reference trait only the config overrides are visited, using a label taken from the name or the reference. The question mark operator returns the first InlineError.

```mermaid
flowchart LR
A[orbital] --> B[entity fields]
A --> C[trait transitions]
A --> D[trait ticks]
A --> E[config defaults]
B --> F[Pass]
C --> F
```

## The Pass methods
Lines: 126-216
The impl Pass block has the real work. The field method visits a field default, then if the field type is Behavior it treats the mock candidates as behavior specifiers. Each must pass is_behavior_specifier or give BehaviorRefUnresolved, and is canonicalized by resolve and joined back with commas. It recurses into items and properties.

The expr method matches on SExpression. For an Array it rejects a first element equal to UNQUOTE_HEAD with UnquoteOutsideQuasiquote, because quasiquote bodies are encoded strings and any such array here is stray. A two element slice pattern matches the behavior/ref form: the argument must be a literal string and not a binding, or BehaviorRefNotLiteral is returned. It is resolved and replaced in place. Other arrays recurse. For an Object it tries TraitValueRef then OrbitalValueRef, chained with or_else, and writes the canonical behavior name back. It recurses into other keys only.

```mermaid
sequenceDiagram
participant E as expr
participant R as resolve
participant L as lookup
E->>R: behavior and member
R->>L: cache miss
L->>R: canonical name or reason
R->>E: result
```

## Resolve and lookup
Lines: 218-273
resolve builds a cache key from the behavior and the member's literal. If the key is absent it calls lookup and stores the Result of String or String. The stored result is cloned and its error text mapped with map_err into InlineError::BehaviorRefUnresolved with the literal and path. Caching means each behavior is loaded only once per pass.

lookup clones the import chain, calls the loader's load, and checks with any that the schema declares the trait or orbital. A missing member gives a message naming the behavior. Specs beginning with ./ return unchanged. Otherwise it takes the last path segment with rsplit and asks the loader for owning_prefix, producing prefix slash name, or the original name if there is none.

## Tests and how the crate uses it
Lines: 275-621
The tests build a one orbital schema from JSON with a trait typed field and an effect, then run the pass against a loader whose base is the crate's src directory and the fixtures under it. They check relative values stay as written, a literal behavior/ref resolves, unknown behaviors, traits and orbitals fail with ORB_T_BEHAVIOR_REF_UNRESOLVED, bindings and computed values fail with NOT_LITERAL, behavior field mocks resolve, and stray unquotes fail. Control tests check plain objects, quasiquote bodies and string fields are left alone. A last test checks that the error codes match the validator's ErrorCode vocabulary.

The function is called by the inline phase, defined elsewhere, over the whole schema with the shared loader.
