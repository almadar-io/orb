## What this file is for
Lines: 1-34

This module implements the resolution of field projections, the type syntax T.f. A projection says "the declared type of field f on entity or struct type T". The pass runs before any lowering reads a type, so after it every FieldOf node carries the type it points to. It sits in the lower module of the orbital-lolo crate, the L1 stage that turns .lolo programs into .orb.

The entry point is resolve_field_projections, visible only inside the crate (pub(crate)). It takes a shared reference to a Program and returns a new Program or a LowerError. It clones the program and mutates the clone, which shows ownership at work: the input is only borrowed, the output is owned.

The function first builds the table of declared types, then rewrites alias-qualified names for each orbital, then walks every type position with a closure that calls resolve. The closure is passed as a mutable reference to a trait object, so the same walker code serves different callers.

```mermaid
flowchart LR
A[resolve_field_projections] --> B[declared_types]
A --> C[qualify_alias_names]
A --> D[visit_orbital]
D --> E[resolve]
```

## Collecting declared types
Lines: 35-80

The alias Declared maps a type name to a list of field tables. A list is used so that a name declared twice can be detected later instead of silently overwritten. The function declared_types fills it using HashMap entry and or_default.

It defines two closures. entity_fields turns a slice of EntityField into a name-to-TypeExpr map. alias_fields matches on the TypeBody of an alias: a Struct gives its members, an Entity body gives its fields, and an Alias body gives whatever record_fields returns on the inner type. Everything else yields None. A match on an enum with a catch-all arm is the way Rust handles "only some variants matter".

Aliases come from the program and from each orbital, joined with chain and flat_map, which are lazy iterator adapters. Entities, including extra_entities, are then added by name.

## Resolving one type
Lines: 81-153

The function resolve is recursive and takes the type mutably, the declared table by reference, and a stack of projection strings. For a FieldOf node it builds the text T.f and a small error closure that captures it. It looks up the type, then uses a slice pattern, let [fields] = decls.as_slice() else, to demand exactly one declaration. A let-else binding either matches or runs the diverging else branch.

It then clones the field type, checks the stack for the same projection to detect a cycle, pushes, resolves the inner type recursively, pops, and stores the result in the resolved slot as a boxed type. Each failure is a LowerError::FieldProjection with a reason.

The other arms recurse through Array, Optional, Map, OpenObject, Object, Union and Match types so a projection nested anywhere is found. The final arm returns Ok for leaf types.

## The visitor functions
Lines: 154-390

A type alias Visit names a trait object type, a dynamic FnMut closure that takes a mutable TypeExpr and returns a Result. The lifetime parameter on it lets the closure borrow local state. Closures that implement FnMut can mutate what they capture, and the dyn form allows one walker to accept any such closure without generics.

visit_alias, visit_config, visit_entity_fields, visit_listens, visit_emits, visit_entity, visit_trait and visit_orbital each walk one kind of node and call visit on every type expression inside. They use try_for_each, which stops at the first Err, and the question mark operator for the same early return.

visit_expression walks s-expressions. It skips quote forms and, for let forms, pulls out each binding annotation with binding_annotation_type, visits the type, and writes it back by serializing through serde_json and from_json_value. The expect calls there assert that the round trip cannot fail. visit_orbital covers the expects clauses with a match on ExpectsKind, then entities, traits, config, body, extended fields, imported listens and uses.

```mermaid
flowchart LR
A[visit_orbital] --> B[visit_trait]
A --> C[visit_entity]
A --> D[visit_config]
B --> E[visit_expression]
C --> E
```

## Alias-qualified names
Lines: 391-462

A shape field such as owner : Inner.Customer, where Inner is a uses alias, is not a projection. It names the entity Customer of the spec Inner imports. qualify_alias_names collects the file aliases and the orbital aliases, and rewrites such types inside expects identity and expects entity shapes. The or-pattern in the if let matches either variant and binds the same fields name.

rewrite_alias_head replaces the FieldOf node with a plain Named type using assignment through the mutable reference, and records the name in seen. If the alias name is also a declared type the qualified name is ambiguous and the function returns an error. The names seen are pushed onto alias_entity_refs on the orbital so the later type check accepts them.

## How the crate uses it
Lines: 462-462

The visit_alias, visit_config and visit_orbital functions are pub(super), so sibling modules under lower can walk types the same way. The pass itself is called once from the lowering driver, which is defined elsewhere, before any code reads a TypeExpr.
