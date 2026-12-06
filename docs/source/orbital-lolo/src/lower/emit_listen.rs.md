## What this file is for
Lines: 1-107
This file lowers the event surface of a trait: the emits declarations, the listens declarations and the ticks. It sits in the lower module of orbital-lolo. Its main job is to turn authored payload types such as entities, struct aliases, unions and type parameters into the flat list of PayloadField values that the core schema stores. It starts with use super::*, which pulls the parent module's names into scope.

definer_knob_of asks orbital_core_base whether an emitted event name is a config reference and returns the knob name. The comment explains why this lives at L1: later the inline phase overwrites the event with a literal, so the origin would be lost.

bare_entity_alias_name returns a marker for an event payload that is a whole entity: the sentinel at-entity for a bound entity row, a type parameter sentinel, or the entity's own name. It matches on the TypeExpr enum with guards and returns an Option.

lower_match_field_type returns a pair of a type string and an optional list of PayloadTypeWhen conditions. For a plain type the list is none. For a type-level Match it builds one condition per non-wildcard arm using filter_map, which both filters and maps in one pass. The function is shared by the emit path and the listens path, so there is one conversion, not two.

split_payload_spread handles a payload entry written with three dots. A struct alias is replaced in place by its fields, and a trait type parameter becomes a dollar marker the inline phase fills later. It returns Result of a tuple of the remaining fields and the optional marker, and reports PayloadSpreadTwice, PayloadSpreadNoDefault or PayloadSpreadUnknown.

```mermaid
flowchart LR
A[lower_emit] --> B[split_payload_spread]
A --> C[lower_match_field_type]
A --> D[definer_knob_of]
A --> E[bare_entity_alias_name]
```

## Emits without an inline payload
Lines: 109-207
lower_emit takes the Emit AST node, the alias and entity tables, the event aliases, the trait's type parameter names and the parameters with a has-default flag. It returns Result of EmitDefinition. The long comment explains two separate mechanisms for type parameters, the alias's own and the trait's own, and why a walk of an alias body needs both names in scope.

When the emit has no inline payload, the code looks the event name up in the event alias table. If an alias exists, its payload is flattened by type_expr_to_payload_fields. The parameter list is built by chaining the alias's optional type parameter with the trait's through into_iter and chain. The scope comes from the call site if given, else the alias, else internal, using nested match expressions on strings and an enum. The description falls back through or_else. With no alias, the result is a payloadless emit.

```mermaid
sequenceDiagram
participant Caller
participant Emit as lower_emit
participant Aliases as event_aliases
Caller->>Emit: Emit node
Emit->>Aliases: get event name
Aliases->>Emit: resolved alias or none
Emit->>Caller: EmitDefinition
```

## Emits with an inline payload
Lines: 208-468
With an inline payload, the code first splits any spread, then loops over each field. A HashSet named seen detects duplicate field names, giving PayloadFieldCollision. Each field is tried against a chain of shapes in a fixed order inside an if-let-else ladder: a tuple type, a trait type parameter sentinel, a list or map of a type union, an anonymous struct, a type union, a scalar entity reference, an array of entities, an array of structs, and finally a plain type.

Each branch pushes a PayloadField with the same set of fields: nullable, field_type, required as Some(true) or none, properties, entity, projected_from and items. The entity case stamps the entity name on the wrapping field, because that is the only place the identity survives flattening to object plus properties. The repeated struct literal is verbose, but it makes each shape explicit. Optional flags use the schema's convention that absent is better than false.

## Decorating and checking against aliases
Lines: 469-530
After the loop, a second loop over mutable fields calls decorate_source_payload and copies descriptions from the source. If an event alias also exists for the same event, an alias consistency check derives the alias's fields the same way and compares them with payload_fields_mismatch_norm. A difference becomes PayloadAliasMismatch, so restating an alias is allowed but silently diverging from it is not. The function then returns the EmitDefinition with the payload schema, definer knob and spread marker. Converting a Vec into the schema's shared type happens through into.

## Comparing two payload shapes
Lines: 532-728
payload_fields_mismatch_norm compares an inline restatement with an alias's fields in an order-insensitive way. It defines two closures. flatten_name resolves a name to fields, first through struct_payload_properties and then through the entity table. It consults a thread-local RESOLVING set, accessed with with and borrow, as a cycle guard so a self-referencing entity like a tag with a parent tag does not recurse forever. normalize rewrites a field whose type is a bare or bracketed name into object or object-array form with properties.

Both sides are normalized, sorted by name with sort_by, and compared field by field for name, type, required flag and nested properties. Nested comparison recurses with the same tables, inserting and removing the name in the guard around the call. It returns Some with a detail text on the first difference, and none when they agree. The tuple of pair and optional name is carried together, so the recursion knows which name was flattened.

```mermaid
stateDiagram-v2
[*] --> Normalized : normalize both sides
Normalized --> Sorted : sort by name
Sorted --> Compared : field by field
Compared --> Mismatch : first difference
Compared --> Agree : all equal
```

## Source fields and flattening payload types
Lines: 730-900
source_payload_field builds a PayloadField for one named type. If the type names a known alias, it keeps the alias name and its nullability. Otherwise it wraps the type in a one-field object and reuses type_expr_to_payload_fields, with expect for the cases that cannot fail. decorate_source_payload copies projection, nullability and the type of additional properties from the source type, then peels through optional wrappers and aliases in a loop, using a seen set to stop on loops, and fills the items of an array or map.

type_expr_to_payload_fields is the general flattener. A top-level type parameter becomes a single field named value with a sentinel. A Named type goes through resolve_payload_type, and an open object becomes one source field. An Object loops over members, reusing the same ladder of shapes as lower_emit. That ladder continues into the next lines of the file.

## Finishing the object case and entity lookups
Lines: 901-1011
The ladder in the Object branch yields a type, optional properties and an optional entity name for each field. It covers a sentinel, a union container, an array of structs, a struct, a union, a named entity in scalar or array form, a cyclic reference and a plain type string. The comment explains that without the entity branch the same authored line lowered to two different shapes depending on whether an inline restatement existed.

After the loop, each flat field is decorated and given closed values from payload_literal_values. Any other payload type, such as a primitive, becomes a single value field.

named_entity_fields returns the entity name, its fields flattened one level and whether the type was an array. It is deliberately non-fatal: an unknown name gives none, so files that lower fine today keep lowering. It uses the question mark operator on a map lookup and unwrap_or_default.

## Sentinels, unions and cycles
Lines: 1013-1197
type_param_sentinel turns a type that names a type parameter into the string dollar name, or bracket dollar name for an array. The inline phase in the compiler resolves it later. The comment names both mechanisms that share it.

union_payload_variants lowers a type union in payload position into a parent field tagged union, with one child field per variant riding in properties. It uses the single union predicate is_type_union from the entity module so payload and entity position agree. Each member is peeled of optional wrappers and matched on its TypeExpr variant: array, named, primitive, SExpr, map and object.

union_container handles a list or map whose element is an inline union, producing a container tag plus an items field. It uses the pattern inline at TypeExpr Union with let-else to bind and test in one step. Shared is a reference-counted wrapper type from orbital_core_base. is_cyclic_ref checks whether a name is mid-expansion in the RESOLVING guard, to tell a cycle from a genuine miss.

```mermaid
flowchart LR
A[union_payload_variants] --> B[is_type_union]
A --> C[struct_payload_properties]
A --> D[is_cyclic_ref]
E[union_container] --> A
```

## Tuples and struct payloads
Lines: 1199-1348
tuple_payload_field lowers a tuple type to a field whose properties are its slots, named by index, and lowers an array of tuples to an array field with items. Collecting an iterator of Options into one Option of Vec, with collect and a question mark, makes the whole result none if any slot fails.

struct_payload_properties is the central recursive function. It finds the record fields of an alias or an inline object, and for a named alias it inserts the name into the thread-local RESOLVING set. If the insert fails, it returns none, which marks a cycle. For each member it tries tuple, sentinel, union container, array of structs, nested struct, self-referential union alias, union, enum alias, cyclic reference and plain type, in that order. The by-name marker for a cycle is properties of Some with an empty list. At the end the guard name is removed, so using the same alias twice in a row does not look like a cycle.

## Small helpers
Lines: 1350-1474
strip_optional recursively removes optional wrappers. string_primitive_alias_as_string keeps the entity-field rule that string-lowering primitive aliases are plain strings. self_referential_union_alias and reaches_alias decide whether a tagged union alias reaches itself, using a depth-first walk with a seen set over every TypeExpr variant. In that case a field keeps its by-name reference instead of expanding the union at an arbitrary depth.

payload_literal_values returns the closed set of values of a payload field: a literal union, a single literal, an enum alias, or the same applied element-wise for an array. It defines a local closure named literals and treats a union of bare words as closed but an all-primitive union as a type union.

## Enums, entity lookup and listens
Lines: 1476-1607
enum_alias_payload_type says an enum travels in a payload as a string, so a field typed by a literal union alias does not leave the alias name behind. resolve_payload_type resolves an entity name into payload fields by wrapping its fields in a synthetic object and reusing struct_payload_properties, and otherwise returns UnknownPayloadType.

lower_listen converts a Listen AST node into a ListenDefinition. The payload mapping values and guard pass through desugar_expr_match, and the raw event string is split into a bare event and a source by split_listen_source, which delegates to split_event_address in orbital_core_base. The accepted spellings in the comment are star dot EVENT, Trait dot EVENT, Orbital dot Trait dot EVENT and a bare EVENT.

lower_tick converts a tick: a TickInterval enum becomes either a number, a cron string or an at expression, and effects pass through desugar_expr_match and desugar_notify, collected into a Result of Vec.

## Tests for recursion and cycles
Lines: 1609-1800
The test module recursive_struct_payload_tests builds a self-referential alias called MenuItem and checks that struct_payload_properties terminates, marks the recursion point with empty properties, and releases its guard so a second call expands again. A second test checks the Object branch of type_expr_to_payload_fields. A third checks that payload_fields_mismatch_norm terminates on a self-referential entity relation. The fourth starts a depth-two test with ContainerItem and PortItem aliases.

## Depth-two and direct self-reference tests
Lines: 1801-2174
The depth-two test builds an event alias and an inline Emit with the same field, calls lower_emit, and asserts that the honest restatement lowers instead of raising PayloadAliasMismatch. It also directly compares a bare name at depth two with the fully expanded alias. The helpers direct_self_ref_aliases_and_entities and loaded_event_aliases set up a struct that refers to itself through an entity field, and the tests show the recursion point keeps the empty properties marker, that a real type change is still caught, and that a trait type parameter nested inside a struct alias member resolves to the dollar sentinel on both paths.

```mermaid
flowchart LR
A[test setup] --> B[lower_emit]
A --> C[payload_fields_mismatch_norm]
B --> D[EmitDefinition]
B --> E[PayloadAliasMismatch]
```

## Tests for the entity marker
Lines: 2176-2388
entity_payload_marker_tests check that a payload field typed by an entity is stamped with that entity name, in scalar and array forms, through both the inline path and the alias path, so downstream code never has to guess from name or shape. They also check that a sealed type and a language program type like Viewer are known payload types with no entity marker, and that an unknown name such as Viewr returns UnknownPayloadType. The assertions use assert_eq and matches!.

## Tests for enums and closed values
Lines: 2390-2588
struct_payload_enum_alias_tests build a table of aliases: an enum, a quoted literal union, a union of structs, two structs and an Activity struct that uses them. The tests check that an enum alias field travels as a string, that closed fields carry their values, that a union of bare words including a primitive spelling is a closed set, that an all-primitive union is not, and that struct and primitive fields are unchanged.

## How the crate uses it
Lines: 2588-2588
The pub(crate) functions here are called by the trait lowering code, which lowers emits, listens and ticks, by the entity module and the parent lower module, and by orbital_ref for listens on imported orbitals. The helpers shared with the entity module, such as RESOLVING and is_type_union, are defined there, not in this file.
