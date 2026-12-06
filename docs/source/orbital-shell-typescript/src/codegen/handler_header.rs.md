## What this file is for
Lines: 1-30

This module holds the shared pieces that the generated TypeScript handler files have in common. Its header explains that both backends emit a per-trait handler file with an identical block: a source metadata constant, state and event type declarations, entity-type collection from effects, and agent row aliases. Call sites keep their own imports and wiring, and this module owns only the shared middle.

The first function, core_imports_clause, takes a reference to a BTreeSet of string slices and returns a String such as an import type statement from the core package. A BTreeSet keeps its items sorted and unique, so the emitted import is deterministic. The code collects the set into a Vec of slices with iter and copied, then joins with a comma and space. The format! macro doubles its braces to print literal ones.

```mermaid
flowchart LR
A[BTreeSet symbols] --> B[core_imports_clause]
A --> C[core_value_imports_clause]
B --> D[import type line]
C --> E[import line]
```

## Value imports and named struct types
Lines: 32-67

core_value_imports_clause is the same idea for a value import, not a type import, for runtime functions pulled from the core package. Splitting the two keeps type-only imports erased by the TypeScript compiler.

named_type_roots is pub(crate), visible only inside this crate. It has a lifetime parameter a that ties the output slices to the input slices, so no string is copied. It uses filter_map with split on a dot and takes the first piece, collecting into another BTreeSet; a dotted name such as Outer.Inner imports its root only.

named_struct_type_import_line returns an empty String when there are no names, so a file never gets an empty import that would trip a TypeScript unused-locals check. Otherwise it joins the roots into an import type line from the given module path.

## Inlined type declarations
Lines: 69-124

A series of pub const items hold TypeScript source text as &'static str values: TRAIT_FIELD_REF_DECL, TRAIT_FIELD_VALUE_DECL, ORBITAL_FIELD_VALUE_DECL, BEHAVIOR_FIELD_VALUE_DECL and PATTERN_VALUE_DECL, each with a Zod schema twin. Constants in Rust are inlined at use sites and have a fixed type, here a string slice that lives in the binary.

The comments explain why the types are inlined and not imported: the generated file must not depend on a symbol that an older, scaffold-pinned core version might not export, and it avoids an import cycle. The pattern types are deliberately the storage shape, with no undefined array elements and no readonly arrays, so they stay assignable under the row type's index signature.

```mermaid
flowchart LR
A[TRAIT_FIELD_VALUE_DECL] --> B[TRAIT_FIELD_VALUE_SCHEMA_DECL]
C[PATTERN_VALUE_DECL] --> D[PATTERN_VALUE_SCHEMA_DECL]
E[ORBITAL_FIELD_VALUE_DECL] --> F[ORBITAL_FIELD_VALUE_SCHEMA_DECL]
```

## Zod core imports and how the crate uses it
Lines: 126-145

zod_core_value_imports takes the emitted Zod text and a set of schema names defined locally. It builds a set of FieldValueSchema and SExprSchema from an array, filtering to those that appear in the text and are not defined locally, using into_iter, filter and collect. It also adds FieldValueSchema when a trait or orbital schema name is present, since those depend on it. Keying the import on the text itself means the import list can never drift from the schemas.

lib.rs re-exports core_value_imports_clause, and the TypeScript backend, defined elsewhere in the crate, uses the other helpers while writing handler, config and entity files.
