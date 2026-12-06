## What this file is for
Lines: 1-67
This file lowers entity declarations and, more importantly, every type expression an entity, event payload or config field can use. It sits in the lower module of orbital-lolo. The parsed tree has a TypeExpr enum, and the core schema has FieldDefinition and FieldType. This file is the translation between them. It begins with use super::* and RefCell from the standard library.

Two thread_local statics follow. RESOLVING is a RefCell around a HashSet of alias names currently being lowered on this thread, and it is marked pub(crate) so emit_listen.rs shares the same guard. VARIANTS is a RefCell of a Vec used to detect an unbounded cycle among tagged union variants. A thread-local is a static with one copy per thread, and RefCell gives interior mutability checked at runtime, so the guard can be changed through a shared reference.

lower_entity takes an Entity, the alias table and the set of entity names. It first rejects a retired header word, checks that a shared entity names its persistence mode, lowers every field with lower_field, checks sealed fields, converts the AST persistence enum into the core one with a match, and builds an EntityDefinition. Optional collections use bool then, so an empty list becomes None.

```mermaid
flowchart LR
A[lower_entity] --> B[lower_field]
B --> C[lower_source_field]
C --> D[lower_type_expr]
A --> E[check_sealed_fields_are_runtime]
```

## Sealed fields, waivers and config-only types
Lines: 69-159
sealed_in_field returns the sealed type name a field refers to, looking through array items and record members. It chains Option methods: and_then, or_else and find_map. check_sealed_fields_are_runtime enforces a rule named EXEC-METAL-3: a sealed value never comes from the wire or storage, so only an in-memory runtime entity that is not browser-stored may hold one. The error is LowerError Coded with a code string and a formatted message.

access_waivers_of turns the declared pairs of operation and reason into an AccessWaivers record by matching on the operation string, and returns None when empty. config_only_through_aliases walks a type, following record aliases with a seen set to avoid loops, to find a config-only type such as a secret reaching an entity field. It returns an Option of a static string and the alias it came through. The match covers every TypeExpr variant that can contain another type.

## Fields from source types
Lines: 161-378
source_nullable decides if a type is nullable. It defines an inner fn visit, which is a function nested in a function and cannot capture variables, and it inserts and removes each name in the seen set so only the current path counts as a cycle. source_additional_type loops through optional, field-of and alias wrappers to find the type of extra properties of an open object.

lower_source_field calls lower_type_expr and wraps its tuple into a FieldDefinition. For an object type it also lowers the additional properties recursively, using transpose to turn an Option of Result into a Result of Option. lower_field wraps this for a declared entity field: it applies a display name to a relation or errors with ORB_L_DISPLAY_NOT_A_RELATION, sets required, key, unique and intrinsic flags with the Some or none convention, and rejects a config-only type with ConfigTypeInEntity.

field_ref_record turns the record part of a field reference type into the IR spelling, such as at-entity, at-payload with a knob, a dollar name for a type variable, or an entity name. field_ref_value lowers the value part, making a named-entity-row knob into a relation. LoweredType is a type alias for the five-part tuple of field type, values, items, properties and relation that lower_type_expr returns.

## Lowering a type expression: scalars and names
Lines: 380-537
lower_type_expr is the heart of the file: one big match on TypeExpr that returns a LoweredType. Primitive names go through primitive_to_field_type. Placeholder forms such as bound entity rows, trait, orbital, behavior, slot, pattern, secret, s-expression, event reference and match each map to a first-class FieldType or, defensively, to an object, because the parser rejects them where they should not appear.

A FieldRef recurses on its record and lowers its value into items. A Named type is resolved in a fixed order: an alias, an entity, a primitive spelled as a name, a language program type, a sealed type, a type parameter, and otherwise an UnknownType error with a closest-name suggestion. For an enum alias the result is a string with a values list. For a type alias the RESOLVING guard is inserted first; if the name was already present, the function returns a by-name Union carrying the name, which is how recursive aliases terminate. The VARIANTS vector is swapped out with std::mem::take and put back afterwards. A named entity becomes a relation with cardinality One.

```mermaid
flowchart LR
A[Named type] --> B[alias]
A --> C[entity relation]
A --> D[primitive]
A --> E[program type]
A --> F[sealed or type var]
A --> G[UnknownType error]
```

## Lowering compound types
Lines: 538-791
An Array of a named entity becomes a relation with cardinality Many. An array of json becomes an array of unconstrained objects. Otherwise the element is lowered and wrapped in a FieldDefinition stored in items inside a Shared, a reference-counted wrapper. A tuple lowers each slot into properties keyed by index. A Map lowers its value into items and marks an entity value as intrinsic, because a map keyed to an entity holds rows, not ids. An Object lowers each member into an IndexMap of properties, with required set from the bang marker.

A Union first tries struct_union_variants for a tagged union. Otherwise, if every member is a name, primitive or string literal, it flattens into a string with a values vocabulary. A single string literal becomes a vocabulary of one, which is what makes it usable as a discriminator. Optional unwraps its inner type, and relation-many forms become arrays. The last two functions, primitive_field_type and primitive_to_field_type, are the one source for primitive names, delegating to FieldType::from_primitive_name.

## Tests: basics and unknown names
Lines: 793-900
The tests module opens with a test of is_type_union that shows sealed and primitive members make a union, while two bare words stay an enum and a near name counts as a word. A small helper named lower calls lower_type_expr with empty tables. Tests check that an array of json lowers to unconstrained objects, that node keeps its own tag as scalar and array, that the language program type Viewer lowers to its record shape, and that an unknown name starts an error test. These show Rust unit tests inside the same file, with assert! and matches!.

## Tests: type parameters and generics
Lines: 901-1054
These tests finish the unknown name case for nested types, then check scoping. An alias type parameter is in scope only inside its own alias body, and a trait type parameter is in scope only when passed in the params slice. A generic alias Page lowers its variable into a type-variable field, and substitute_type_vars replaces it by an entity relation. A non-generic alias Plain is the control and stays unchanged. Building a FieldDefinition from JSON with from_json_value and serde_json::json is a handy way to construct a value in a test.

## Tests: unions
Lines: 1056-1378
These tests cover unions. A union of a primitive and records is a union with variants keyed by name. An inline record inside a union keeps its fields and a recursive reference by name. A local alias or entity shadows a program type. A plain recursive struct expands once and ends in a by-name back-reference, and the guard is released afterwards so a second use expands again. predicate_aliases builds a tagged union with a nested inline union, and a test shows that an inline union re-entering its own variant gives a CircularType error, while a variant reached again through a named alias lowers fine. Other tests show that two list arms in a union produce UnionArmCollision, and that literals plus an object become two arms while literals alone stay a vocabulary.

## Tests: back-references and maps
Lines: 1380-1637
One test pins the older tagged union recursion in which DrawItem is a union of DrawShape and DrawGroup, showing the wire shape stays a by-name union at the recursion point. assert_backref is a helper that checks the shape of such a reference. Another test lowers a recursive union through list and map variants. The rest covers maps of entities: a map value keeps a row relation with the intrinsic flag, nested maps and struct members keep it, and a list element relation stays an id list. Closures like map_of and helper functions keep the tests short.

```mermaid
stateDiagram-v2
[*] --> Entered : insert in RESOLVING
Entered --> Expanded : first visit
Entered --> BackRef : name already present
Expanded --> [*] : remove from RESOLVING
BackRef --> [*] : by-name Union
```

## One reading of a type union
Lines: 1639-1830
is_type_union is documented as the single reading of A or B or C, and every site that must tell a type union from a string enum has to call it. The rule is all or nothing: every member must be a literal or a type, and at least one must not be a literal. is_type_union_with takes the alias lookup as an impl Fn closure, so the L1 check phase in another file can apply the same predicate. It uses a nested fn variant that takes a trait object, dyn Fn, which is dynamic dispatch through a vtable.

struct_union_variants lowers the variants of a type union into pairs of name and FieldDefinition. Recursion is carried by name, and VARIANTS records the named variants being expanded, so re-entering one without a named alias in between gives a CircularType error. String literals are grouped into one vocabulary arm placed where the first literal stands. Finally union_arm_collision from orbital_core_base rejects two arms with the same identifier.

The rest of the crate uses this file in many places. lower_entity is called from the orbital lowering in mod.rs, lower_field and lower_type_expr are used for trait config and events, RESOLVING and is_type_union are shared with emit_listen.rs and checks.rs, and the call sites themselves are defined elsewhere.
