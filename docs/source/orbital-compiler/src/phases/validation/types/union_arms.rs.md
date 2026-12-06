## What this file is for
Lines: 1-14
This is a small validation pass in the compiler's types phase. It checks that every union, in an entity field, an event payload or a type export, has arms that name distinct model arms. If two arms would collapse into one, the program is refused.

The collision detection itself is defined elsewhere, in orbital_core_base::ir::types: field_union_arm_collision, payload_union_arm_collision and the UnionArmCollision type. This file only walks the schema and reports. The helper refuse turns a collision into a validation error with the code TypeUnionArmCollision, using the collision's Display text as the message.

## Walking the schema
Lines: 15-47
The check function takes the schema and a mutable ValidationResult. It makes three passes.

First, it loops over each orbital. It gets the inline entity with as_inline and chains the auxiliary entities, flattening the Option and keeping only inline ones with filter_map. This is an iterator chain: each adapter wraps the previous one lazily and nothing runs until the for loop pulls items. Each field is tested, and a collision is reported at the path entities.name.field.

Second, it goes through inline_traits from the parent module and visits the events of each trait state machine. Each payload field is checked and reported at a path built from the trait path, events, and the event key.

Third, it goes through the schema's types export. The iter and flatten calls on an Option make the missing case a no-op. Collisions are reported at types.alias.

```mermaid
flowchart LR
A[Entity fields] --> D[check]
B[Event payloads] --> D
C[Type exports] --> D
D --> E[refuse]
```

## Entry point and tests
Lines: 49-84
validate_union_arms is the public function. It creates a local result, runs check, and merges it into the ValidationContext. The tests build a schema from a JSON literal with from_json_value. One test has a type export with two list arms, which must give exactly one error with code ORB_T_TYPE_UNION_ARM_COLLISION at path types.Mixed. The control test has a string arm and a list arm and must give no errors.

```mermaid
sequenceDiagram
participant Test
participant check
participant Result
Test->>check: schema and result
check->>Result: add error
Test->>Result: read errors
```

## How the crate uses it
Lines: 84-84
The types phase calls validate_union_arms next to the other passes in this folder. The context, error codes and inline_traits are defined in the parent module and are not shown here.
