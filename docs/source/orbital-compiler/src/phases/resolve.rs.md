## What this file is for
Lines: 1-111
This is the resolve phase, the last step before code generation. It takes the fully inlined and enriched OrbitalSchema and produces an OirModule, the Orbital intermediate representation that every shell generator reads. The imports bring in a long list of OIR types from the base crate, schema types, an ExprLowerer from the evaluator crate and the EmbedGraph from the sibling program module.

ResolveError is a thiserror enum. Its variants name the ways resolution can fail: a missing entity or trait, an invalid type, a bad S-expression, a relation display that names no field, a type with no shape, a bad tick interval, two orbitals declaring one type name with different shapes, and a field stamping failure. Two variants use the from attribute, so a ShapeError or FieldStampError converts with the question mark. A hand-written From impl converts LowerError into ResolveError with a match.

sorted_id_map turns an IndexMap of ids into a sorted OirIdMap, so the output is deterministic. resolve_to_oir is the public entry. It first refuses conflicting type aliases, builds a Resolver, resolves, and then copies the awaiting-server skeleton predictions into each OIR transition. resolve_sexpr_standalone lowers one expression through the evaluator crate's canonical lowering. is_substrate_op delegates to the base crate, which is the single owner of that predicate.

```mermaid
flowchart LR
A[resolve_to_oir] --> B[refuse_conflicting_aliases]
A --> C[Resolver]
A --> D[predict_await_renders]
C --> E[OirModule]
```

## The Resolver struct
Lines: 112-196
Resolver holds a shared reference to the schema, with a lifetime parameter, and three pieces of state. named_types is a RefCell of a BTreeMap, and named_types_in_progress is a RefCell of a HashSet. RefCell gives interior mutability, which lets methods that take only a shared reference still insert into the maps, and it checks the borrow rules at run time instead of compile time. The comments explain that every resolve method takes a shared reference because of recursive descent. entity_names is computed once.

named_type_ctx bundles four references into a NamedTypeCtx struct, defined later. get_entity_from_ref matches on EntityRef and returns Some only for inline entities, since references and extends are rewritten earlier by the inline phase. get_page_from_ref keeps only route pages, using then_some.

## Resolving the whole module
Lines: 197-393
resolve builds the OirModule step by step. It sets version, locales, site and description, and carries expects names into expected_entities, names only. It resolves each orbital's primary and auxiliary entities, then lets collection policies inherit through a module method. For each orbital it builds an EmbedGraph and resolves each inline trait, stamps entity fields, records the orbital name, stamps the owning orbital onto external events, and sets host_trait from the embed graph's direct_host.

Pages come next, then the default theme, which is picked with find_map over app and orbital themes, and the program's theme definitions. Services are gathered with a HashSet to skip duplicates. Metadata records the time and compiler version. Then the schema sigils at-pages and at-currentTheme are substituted in each transition effect, using std::mem::replace to take the old expression out of a mutable slot and put a Null in its place. Finally the exported types are registered, named_types is moved into the module with take, and close_named_types is run with a lookup closure.

## Substituting schema sigils
Lines: 394-577
resolve_theme_key picks the theme key in order: the orbital's own theme, then the app theme, then DEFAULT_THEME_KEY, using Option combinators and filter to skip empty names. theme_data_key reads the name out of either variant of ThemeRef.

substitute_schema_sigils is a large recursive match over OirExpr. A binding whose root is Pages becomes an array of objects with href, label and optionally icon and roles. A CurrentTheme binding becomes the theme string. Other expression forms are rebuilt with substituted children, which means every Box is unwrapped by dereference and rebuilt. A render-ui effect carries its props as OirValue, so a twin function, substitute_value_sigils, does the same for string values equal to the sigils. Both functions take their input by value, and the closure named sub is reused for each child.

```mermaid
flowchart LR
A[Binding] --> B[Pages array]
A --> C[Theme string]
D[Other expressions] --> E[Rebuilt children]
F[render-ui props] --> G[substitute_value_sigils]
```

## Entities and fields
Lines: 578-754
resolve_entity builds an OirEntity from the definition, copying id, collection, persistence, the shared, identity and browser flags, and the four access policies. Each optional policy is mapped through resolve_sexpr and flipped with transpose, which turns an Option of a Result into a Result of an Option so the question mark works. Instances are converted from SExpression values to OirValue.

check_relation_display looks up the target entity across all orbitals and returns RelationDisplayUnknown when the named display field does not exist on it. resolve_field resolves the shape, builds a required or optional OirField, and carries intrinsic, merged_from, the declared JSON and, except for union types, the enum values. It adds constraints for email, url, image, uuid and phone fields, an OirRelation with a cardinality mapping, and a default value. The long comment records why an unmarked field now resolves as optional.

## Field shapes
Lines: 755-900
resolve_field_shape wraps the inner result in an optional when the field is nullable. The inner function handles tuples first, and then matches on the field type. A union reads its variant names from values and their shapes from properties, so order follows declaration and not hash order. It strips optional wrappers from members, because a union value is one member or another, and returns InvalidType for a union with no variants or shapes.

An array needs items or it returns a ShapeError. An object with properties becomes a sorted Struct, and registers named types for self-references. An object with only items is a map. A relation field delegates to field_shape in the base crate. This part ends where resolve_config_field_shape begins, the twin function for trait config knobs.

## Config knob types and type strings
Lines: 901-1068
resolve_config_field_shape_inner handles each carrier a lowered knob may have. A tuple type comes first. A string starting with Map and an angle bracket is parsed with strip_prefix and strip_suffix, and the value shape comes from items, except for the SExpr brand, which keeps its own type. A field reference returns a FieldRef. A knob with items is an array, a knob tagged union is a union, and a knob with properties is a sorted struct. Everything else goes to type_string_to_oir.

type_string_to_oir turns a text type such as string, int, boolean, a bracketed array, a tuple or a Map into an OirType. The final match maps names to types, uses NumWidth for sized numbers, and returns errors for bare array, list, json and tensor text, since they have no shape. Unknown names default to String, which is a deliberate fallback noted in the code.

```mermaid
flowchart LR
A[Config field] --> B[Tuple]
A --> C[Map]
A --> D[Array or Union]
A --> E[Struct]
A --> F[type_string_to_oir]
```

## Traits, events and listeners
Lines: 1069-1297
resolve_trait copies identity fields and dispatch onto an OirTrait, finds the initial state, and adds the states. Events come from the state machine, with empty keys skipped, an external input computed by a base-crate helper, and payload schemas converted with payload_field_to_oir_type. Duplicate event keys are merged so the payload-typed entry wins. Events used only by transitions are added next.

It resolves transitions and collects the render slots they use, then resolves ticks and listeners. For a listener it maps the ListenSource enum to the source fields, and carries the guard, key and payload mapping through resolve_sexpr. Emits and the declared config schema with its defaults come last. The config schema keeps the values list only when the knob is not a union.

## Emits, transitions, ticks and pages
Lines: 1298-1530
resolve_emit converts scope with a match and the payload fields with type_string_to_oir. resolve_transition maps the from field, treating a single star as Any, and resolves the guard and effects.

resolve_tick turns the interval into an OirInterval. A missing interval is allowed only when there is an at deadline. A text interval is matched by suffix, with ms checked before s because s is a suffix of ms, then m, h and d, and then a valid cron expression. Hours and days become milliseconds, and anything else is an InvalidTickInterval error. Numbers are milliseconds.

resolve_page copies the page's fields and sections, and builds trait bindings. A binding takes the trait's current name by looking up its ref_id through trait_name_by_id, and falls back to the reference name. resolve_section builds an OirPattern from the pattern type and props.

## Stamping and slot collection
Lines: 1531-1614
resolve_sexpr and sexpr_to_value delegate to the ExprLowerer of the evaluator crate. stamp_entity_fields finds the trait's linked entity among the orbital's primary and auxiliary entities, builds EntityFieldStamps and stamps every render-ui effect. stamp_render_ui matches on OirExpr and also recurses into both branches of a conditional.

collect_slots_from_effect gathers every slot a render-ui reaches, including both arms of a conditional. The long comment explains that missing slots made the TypeScript backend skip the modal host. The two stamping functions and this one are associated functions with no self parameter.

## Named types and declared helpers
Lines: 1615-1763
NamedTypeCtx bundles the schema, the two RefCell tables and the entity names, so one reference travels instead of four. config_field_oir_type builds a one-off Resolver. DeclaredTypes holds one Resolver for a whole program and answers config_field and payload_field, which avoids recomputing entity names for each field. config_field_carried_type uses a thread_local static holding an empty program, so a caller with no schema still gets a resolver.

payload_field_oir_type builds a fresh context. declared_struct_type walks the programs' declared aliases using DeclaredShape and falls back to the installed language's program types. declared_entity_names is the single owner of the list of declared entity names. payload_field_to_oir_type calls payload_field_shape_named from the base crate with two closures, one asking whether a name is an entity, the other whether it is a declared alias, then registers struct children and merges named shapes into the table with the entry API.

## Recursive named types
Lines: 1764-1868
typeref_name finds a TypeRef name directly or inside one array or optional layer. register_named_type_children registers the definition for each self-referenced name. The comment explains an earlier bug: using the containing struct as the definition was wrong under mutual recursion, so the name is looked up in the types table first. The in_progress set stops infinite recursion, and the code removes the name again on both the success and the error path.

lookup_named_type_shape finds an alias shape by name, falling back to a sealed record. declared_alias finds the members of a declared type across orbitals and the program. refuse_conflicting_aliases compares serialized shapes in a BTreeMap and returns ConflictingTypeAlias when one name has two shapes. parse_payload_field_type is a one-line wrapper over the base crate.

```mermaid
sequenceDiagram
Payload->>register_named_type_children: struct fields
register_named_type_children->>lookup_named_type_shape: TypeRef name
lookup_named_type_shape-->>register_named_type_children: shape or None
register_named_type_children->>Table: insert once
```

## Tests for payload shapes
Lines: 1869-2300
The test module starts with helper fixtures and checks that key-typed knobs keep their nominal types, that nested entity markers keep their identity or fall back to structs, and that a render-ui nested in a conditional registers its slot. A group of tests checks call-service and cancel-call options, such as a key option that is not a payload.

The empty_schema helper builds a schema with all fields set to None. Further tests check that a union knob and a union payload field become unions, and not structs of optional members, that tagged union members are never optional, that plain object payloads stay structs, that a verified payload field stays the sealed nominal type, and that an entity-marked payload field resolves to a Row type.

## Tests for recursion and unions
Lines: 2301-2752
The next tests cover entity marker fallback, recursive struct payload fields and recursive entity fields resolving to a TypeRef and registering the definition. A mutual recursion test, written from a coordinator review, checks that type A is registered under its own shape and not under the struct that contains the back-reference. Another checks that a single-member back-reference is never read as an enum. A final test in this part checks that a union with no variant shapes is refused and not downgraded.

## Tests for type strings and aliases
Lines: 2753-3009
These tests check theme key precedence, tuple type strings and tuple fields, unset entity markers and type variables, and that types with no shape fail with a position. Several tests check parse_payload_field_type on primitives, semantic scalars, arrays of references, maps and nested maps. The alias_schema fixture builds a schema with two orbitals that declare types, and tests check that a payload typed by a declared alias becomes a TypeRef whose union arms are registered once, and that a type name with two different shapes is refused while the same shape twice is accepted.

```mermaid
stateDiagram-v2
[*] --> Parsed : type string
Parsed --> Primitive : known name
Parsed --> Reference : bare name
Parsed --> TypeRef : declared alias
Parsed --> Rejected : generic text
```

## Tests for pages, entities and ticks
Lines: 3010-3585
Tests check that navigate keeps its payload as params and omits the key otherwise, that page bindings take the current trait name through ref_id, that collections default to the entity name, that relation display reaches the IR or is refused, that render-ui fields are stamped from the linked entity, and that not-found and initial page markers are carried. Two tests check that a config-forward event with an empty key is omitted but a named one keeps its payload schema.

Further tests check to-many and to-one relation shapes, with intrinsic fields becoming rows, and tick resolution: applies_to is kept, cron expressions become OirInterval::Cron, garbage is rejected and all the duration suffixes resolve.

## Tests for expressions and flags
Lines: 3586-3994
The last tests cover expression lowering. Excess arguments are rejected for namespaced operators and binary operators, and variadic operators still accept many. A let binding named after an operator stays a binding. Variadic or and and keep every branch as nested pairs. Callback arguments written as raw bodies lower to the lambda the evaluator binds, with item and index, or acc and item for reduce, an explicit lambda keeps its params, and a value that binds no element stays a value. Only the callback slot is lowered, and nested raw bodies each bind their own item.

The remaining tests check that intrinsic and dispatch flags survive resolution, that only route pages become OIR pages, and that string fields with declared values carry them as enum values, except for union members.

The compiler's phases module calls resolve_to_oir in the final step of compile_schema_with_path. The validation module and the inline phase use DeclaredTypes, config_field_oir_type, config_field_carried_type, payload_field_oir_type and declared_struct_type, which are pub(crate) here.
