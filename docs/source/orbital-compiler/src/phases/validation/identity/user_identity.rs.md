## What this file is for
Lines: 1-10
This file decides the shape of the @user binding: the viewer that every program has, plus the row of the entity the program tags as its identity roster. It sits in the identity folder of the compiler's validation phase.

It re-exports some readers from orbital_core_base::entity_vocabulary with pub(crate) use: identity_field, user_field_of, vocabulary and EQUALITY_OPS. The comment says they live in the base crate so that role_satisfying_policy reads the same shape. This is the project's rule that a check two crates need lives upstream.

## Finding the identity entities
Lines: 12-73
identity_entities_tagged_of walks a slice of Orbital and returns a Vec of pairs: a borrowed EntityDefinition and a bool that says whether it is a primary entity. It does two passes. The first visits each orbital's own entity, using if let on EntityRef::Inline, and keeps those whose identity flag is true. The second visits auxiliary entities, which are copies pulled in by imports.

identity_entities_of applies the rule that a primary roster shadows imported copies. It checks has_primary with any, then filters pairs with a closure that keeps primaries, or everything when there is no primary, and maps to the definitions. The returned references borrow from the input slice, and lifetime elision ties them together.

identity_entities calls the same function over a whole schema. The long comment explains why: a behavior declares its own roster so it can run alone, and composing it can drag the roster along as an auxiliary copy, so a primary roster must shadow copies while two imported rosters with no host roster still collide.

```mermaid
flowchart LR
A[identity_entities] --> B[identity_entities_of]
B --> C[identity_entities_tagged_of]
D[identity_type] --> A
```

## The type of @user
Lines: 75-127
identity_expectation_shape reads the shape from an expects declaration when it is an Identity variant. It returns a nested Option, which separates no identity declaration from an identity with no shape.

identity_type builds the OirType of @user for a named trait. It finds the orbital holding the inline trait with a matches! macro that has a guard, takes the expected shape from its expects list with and_then and the question mark inside a closure, and takes the roster fields from the first identity entity. It builds an EntityDefinition with struct update syntax, the dots followed by default_identity_shape, which fills every field not named. The fields come from the roster, else the expected shape, else empty.

Then with_viewer merges the viewer fields, and each field becomes an OirField. A field is guaranteed if the viewer guarantees it or it is required; other fields not already optional are wrapped as optional. So reading @user.name without a default is a possibly missing operand, while @user.id is not. The result is an OirType::Struct.

## Viewer helpers
Lines: 129-157
viewer_guarantees checks the program type Viewer, through program_types::viewer_fields, for a member that is required. default_identity_shape builds an EntityDefinition from a JSON value with from_json_value, named @user with no fields, and merges the viewer into it. expect states that failure would be a bug, since the JSON is a constant. It is visible to the parent module only, using pub(super).

with_viewer clones the identity entity and pushes each viewer field the identity does not declare itself, using is_some_and and identity_field. The identity's own fields win, then the viewer's fill in.

## How the crate uses it
Lines: 157-157
The comments say entity_access.rs shares identity_entities for the access directives, and the orbital-import splice uses identity_entities_of over an alias's orbitals. The operator_args tests call identity_type to check optional viewer members.
