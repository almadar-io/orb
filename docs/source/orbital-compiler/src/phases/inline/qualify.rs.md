## What this file is for
Lines: 1-18
This module implements rule R13: a behavior's local types become Behavior::Type names once they cross into a composing program. The module comment explains that the behavior declaring a type owns the scope its name is written in, so crossing into another orbital renames every type-reference position in one pass. Those positions are the alias table, payload schemas, config, entity fields, and the shape argument of an operator naming a type.

The imports pull schema types from orbital_core_base, the naming helpers qualified_type_name, rename_type_names and split_qualified_type_name from type_compat, and signature_of from the crate's type_infer module. It lives in the inline phase of orbital-compiler.

## The LocalTypes struct
Lines: 19-79
LocalTypes holds a behavior name and a BTreeSet of type names that behavior declared itself. The struct is pub(crate) while its fields stay private, so only this module constructs it directly. The constructor declared_by borrows a name and a BTreeMap of types and keeps only keys where split_qualified_type_name finds no qualifier, because a qualified name was already brought in from another behavior.

qualify returns an Option: if the name is local, Some of the qualified form, using bool::then with a closure. rename_text delegates to rename_type_names with a closure that calls qualify, so the closure borrows self.

rename_declared handles declared shape strings. It parses the text into a DeclaredShape; on failure it falls back to rename_text. Otherwise it defines a closure replace that matches on OirType and rewrites TypeRef and Reference variants, rewrites the main type, the shape name and the named members, then serializes back with serde_json. std::mem::take moves the named map out so it can be rebuilt without cloning. rename_in_place writes only when the text changed.

```mermaid
flowchart LR
A[declared_by] --> B[LocalTypes]
B --> C[qualify]
C --> D[rename_text]
C --> E[rename_declared]
```

## Walking types, fields and config
Lines: 80-169
types rebuilds the whole type table: it clones each member list, renames every member through payload_field, and renames the key with qualify, falling back to a clone. collect into a BTreeMap builds the result.

payload_field is recursive. It renames the field type, the projection, and walks properties, items and additional_properties. The recursion follows nested schema shapes, and iter_mut with flatten visits an Option of a Vec cleanly. projection and record are small helpers for optional pieces.

field_definition does the same for entity fields, with one extra step: a field that refers to a type by name has its values replaced with the qualified name. config_field renames the config type and record, runs shape_arguments over the default expression, and recurses into items and properties. entity applies field_definition to every field.

```mermaid
flowchart LR
A[types] --> B[payload_field]
C[entity] --> D[field_definition]
E[config_field] --> D
B -->|recurse| B
D -->|recurse| D
```

## Traits and shape arguments
Lines: 170-262
trait_definition covers every type position of a trait. It rewrites the source entity through Arc::make_mut, emit payload schemas, event payload schemas inside state_machine.edit, config fields, type_params defaults and type_args values. It then calls rewrite_trait_expressions from the rewrite module with a closure that runs shape_arguments on every expression.

shape_arguments uses try_rewrite on an SExpression, a tree of operator calls. The first closure decides per node: quote and quasiquote forms are kept untouched and everything else is descended. The second closure post-processes arrays. For a let form it renames the declared type string in each binding triple. For any operator whose signature, from signature_of, has a shape_position, the string argument after that position is renamed. The error type is Infallible, so the final match on Err with an empty match proves the error case cannot occur, a Rust idiom for never-failing results.

```mermaid
sequenceDiagram
participant T as trait_definition
participant S as shape_arguments
participant R as try_rewrite
T->>S: each expression
S->>R: visit and rebuild
R-->>S: renamed node
```

## Pulling whole orbitals and crate use
Lines: 263-284
A second impl block adds orbital, which handles an upstream orbital pulled whole by a uses declaration. It renames the types table, the inline entity, every auxiliary entity and each inline trait via trait_definition. The if let patterns on EntityRef::Inline and TraitReference::Inline skip non-inline variants.

The callers live elsewhere in the inline phase, which constructs LocalTypes with declared_by for each composed behavior and applies these methods to what it clones across. This file itself defines no callers.

```mermaid
flowchart LR
A[orbital] --> B[types]
A --> C[entity]
A --> D[trait_definition]
```
