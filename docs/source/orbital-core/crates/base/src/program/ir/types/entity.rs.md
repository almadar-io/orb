## What this file is for
Lines: 1-61

This file defines the entity half of the IR: OirEntity, its persistence mode, its fields, constraints and relations. It is a child module of the types module and starts with a glob import of the parent so it shares serde, OirType and the other names.

OirEntity is a struct with serde attributes: rename_all camelCase, and for optional or default fields, skip_serializing_if so the JSON stays small. It holds a name, an optional id used as a durable join key, a collection name, a persistence mode, a list of OirField, defaults, pre-authored instances, cross-references to traits and pages, and flags: shared, identity and browser. The std::ops::Not::not path used as a skip predicate means skip when the bool is false. Four optional OirExpr fields hold the read, create, update and delete access policies.

```mermaid
flowchart LR
A[OirEntity] --> B[OirField]
A --> C[OirPersistence]
B --> D[OirRelation]
B --> E[OirConstraint]
D --> F[OirCardinality]
```

## OirEntity methods
Lines: 63-155

is_client_resident is true for a browser entity or a Runtime one. new builds an entity from impl Into of String and uses the name as the default collection; it clones the name before moving it. declares_access_policy returns true if any of the four policies is set, and the comment says one declared directive counts as a declaration, so the entity does not inherit a sibling's.

find_field and has_field search the field list. required_fields returns impl Iterator with a borrowed lifetime, so the caller gets a lazy filtered view with no allocation. required_create_field_names chains five filters: required, not a framework stamped field, not intrinsic, no default and no merged_from, then maps to string slices. frame_fields returns the intrinsic field names, and the comment calls it the only frame allow-list.

## Persistence and fields
Lines: 157-273

OirPersistence is a Copy enum with Persistent and Runtime. Default is derived and the default variant is marked with the default attribute. It serializes in lowercase.

OirField holds a name, a field_type, a description, a required flag defaulting to true through the function default_true, a default value, constraints, enum values, a relation, an intrinsic flag, a merged_from name and a declared JSON value. The declared field keeps the field as the resolved schema wrote it so the mock seeder can emit it verbatim.

The constructors use the builder style. new makes a required field, optional wraps the type in Optional and sets required false, make_optional takes self by value and returns it, and with_constraint pushes a constraint. effective_type delegates to OirType::effective, which avoids marking optionality twice.

## Constraints and relations
Lines: 276-317

OirConstraint is an enum tagged with a type key. Its variants either hold a value, such as MinLength and Max, a regex, or nothing, such as Email and Unique. This is serde's internally tagged enum form. OirRelation holds the target entity, an optional id twin, a cardinality, an optional foreign key and an optional display field. OirCardinality has four variants: OneToOne, OneToMany, ManyToOne and ManyToMany.

How the crate uses it: the types module re-exports these items, OirModule holds a Vec of OirEntity, and code generators read fields, policies and frame fields from here.
