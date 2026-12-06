## What this file is for
Lines: 1-12
This module is one validation pass in the compiler's types phase. It checks the types export of a schema: every name that a type alias refers to in its shape must resolve to something that exists. The doc comment at the top says the ban on generic types is not here. That rule belongs to a lint written in the standard library, named std-orb-lint-generic-types.

The imports show where things come from. Schema types such as FieldType, OrbitalSchema and PayloadField come from orbital_core_base, the kernel's base crate. The error code, ValidationError, ValidationResult and ValidationContext come from the parent module, reached with super.

## Checking alias references
Lines: 12-48
is_value_kind takes a string slice and asks whether the kernel can read it as a FieldType. It wraps the name in a JSON string value and calls from_json_value, then uses is_ok on the Result. This is error handling used as a test: a Result is an enum of Ok or Err, and here only the success case matters.

check_alias_references is the core of the file. It takes the map of aliases to field lists, a closure reference named is_entity, and a mutable ValidationResult. The closure is passed as a dyn Fn trait object borrowed with an ampersand, so the caller can hand in any closure that answers whether a name is an entity. The mutable reference lets the function add errors without owning the result.

For each alias it asks declared_alias_shape for the shape, and a let-else with Ok skips an alias whose shape cannot be read. It collects names with names_in, sorts them and removes duplicates. A name is accepted if it is another alias, an entity, a value kind, a sealed type, or a program type. Otherwise add_error records a TypeUnknown error at the path types.alias.

```mermaid
flowchart LR
A[Alias shape] --> B[names_in]
B --> C[Known name]
C -->|no| D[TypeUnknown error]
C -->|yes| E[Accepted]
```

## The public entry point
Lines: 50-61
validate_generic_types is the public function. It builds a fresh ValidationResult, and if the schema has a types export it runs check_alias_references. The entity test is a closure that looks the name up in ctx.entity_definitions. The closure borrows ctx immutably, and the result is merged into ctx afterwards, which is why a separate local result is used: it avoids borrowing ctx both ways at once.

## Tests
Lines: 63-120
The test module is compiled only under cfg(test). A helper named payload builds a PayloadField with most options set to None. Three tests follow. The first shows a type export may name a language value kind such as EventAddress or trait. The second loops over SEALED_TYPES from the base crate and accepts each. The third shows that a name like Nonexistent still yields exactly one error with the code ORB_T_TYPE_UNKNOWN.

```mermaid
flowchart LR
A[Value kinds test] --> D[check_alias_references]
B[Sealed types test] --> D
C[Unknown name test] --> D
```

## How the crate uses it
Lines: 120-120
The validation context in the parent module is the one that calls validate_generic_types as part of the types phase. Its sibling passes, such as the union arm check, follow the same shape. The parent module and the error module are defined elsewhere, so their details are not shown in this file.
