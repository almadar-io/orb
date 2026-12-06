## What this file is for
Lines: 1-117
This file is the config type validator of the compiler's validation phase. A trait declares config knobs, and each knob has a declared type and usually a default. The lowering step from lolo to the orb IR fills in typed carriers named items, properties and values, and this file checks that every default literal fits the declared shape: array against scalar, object against primitive, enum membership, and the same again for each element and property.

The imports show the layers. The evaluator crate gives IsoShape, the base crate gives the schema types such as ConfigField, FieldDefinition and SExpression, and the sibling modules give ValidationError and the render-ui binding resolver.

is_deferred_computed is a small predicate over an SExpression. A value that is a binding, or an array whose first string is a known operator or contains a slash, is a computed call and not a literal. Its shape exists only at runtime, so static checks skip it. The if-let patterns show pattern matching on an enum: each one tests a variant and binds its contents in one step.

TraitEventCtx is a struct with two HashSets, the events a trait may name and the knobs that define events. trait_event_ctx builds it by gathering raw event names from emits, listens, state machine events and transitions into a Vec of string slices. Those slices borrow from the trait definition, so no copies are made until a name goes into the owned set. A raw entry that is a config sentinel is resolved through that knob's default, and the Option chain with and_then keeps the lookup flat.

```mermaid
flowchart LR
A[Emits] --> D[trait_event_ctx]
B[Listens] --> D
C[Transitions] --> D
D --> E[TraitEventCtx]
```

## Event names and addresses
Lines: 118-405
trait_event_names and orbital_event_names expose event vocabularies. The orbital version walks inline traits with filter_map and flat_map, then collects transitions and emits into a HashSet. This is a lazy iterator chain ended by collect.

EventScope is a struct with a lifetime parameter. Its orbital name and optional reference to an EventRefIndex are borrowed with the lifetime a, which tells the compiler the scope cannot outlive what it points to. It derives Default so tests can build an empty one. is_event_address tells a dotted address from a bare name.

validate_call_service_event_addresses loops over every inline trait's transition effects and tick effects. check_event_address_args then recurses through an effect tree. For a browser tab-watch request, and for a call-service whose registry parameter is typed as an event address, it asks the index to check the value. It skips values starting with at, question mark or dollar, because those resolve later. It also checks list members whose declared member type is an event address.

EventRefIndex holds the declared external inputs of each trait, keyed by orbital and trait name, plus a payload index. Its check method splits an address with split_event_address and matches on the ListenSource enum. Each failure returns a Vec of ValidationError values with a suggestion, such as writing Orbital.Trait.EVENT when the trait lives in a sibling orbital.

```mermaid
sequenceDiagram
participant Effect
participant check_event_address_args
participant EventRefIndex
Effect->>check_event_address_args: call-service args
check_event_address_args->>EventRefIndex: check address
EventRefIndex->>check_event_address_args: errors
```

## Binding type checks on knob defaults
Lines: 406-687
ReferenceBindingCtx bundles what a binding check needs: the trait, the entity definitions, the record aliases in scope and the trait's own payload fields. trait_own_payload_fields gathers those fields, keeping the first field seen for each name, using a HashSet insert result as a seen test.

config_declared_kind turns a knob type tag into the vocabulary of set_value_type_compatible. It is a match with guards: event, slot and icon tags map to string, numeric widths map to number, Map tags map to object, and other generic forms return None to defer.

knob_prop_type_union searches a trait's render-ui trees for a pattern prop bound to a given value and returns the full type union from the pattern registry. It defines an inner recursive function walk that takes mutable references to the seen set and result list, showing borrowing across a recursion.

check_reference_binding_type resolves an entity or payload binding with resolve_binding_type and compares it to the knob type. Unknown, null and trait reference results defer. A mismatch becomes a TraitConfigShapeMismatch error with a suggestion. The long comments record why the check is an error and what the corpus measurement showed.

## The entry points
Lines: 688-900
validate_all_config_types is the public driver. It builds an EventRefIndex, runs the call-service address check, then goes through each orbital. For each trait reference it matches on the TraitReference enum. An Inline trait gets an event context and a binding context and each config field is checked. A Reference trait with config checks only entries that are full declaration forms, because plain wiring has no known base type before inlining. The result is merged into the ValidationContext at the end.

validate_all_entity_field_defaults checks that each entity field default fits its declared type, using check_field_def_shape and re-labelling the errors as EntityFieldDefaultShapeMismatch.

validate_config_field starts at the end of this part. It runs the shape check unless the knob names fields, then the field-reference check, and begins the special cases for render-ui and node typed knobs.

## How the first part fits together
Lines: 900-900
The functions in this part prepare the scopes and contexts. Later parts use them to check each shape. The event index and binding context are defined here and passed down by reference.

## Finishing validate_config_field
Lines: 901-961
The node branch accepts an object, an array, a string or null as a default and rejects other values with a message that tells the author how to write renderable content. An operator call array is skipped. The event branch checks only dotted addresses here, because membership and string-ness are checked by a lint in the standard library. A definer knob skips the check, since its value creates the event name.

## Resolving the record a field knob names
Lines: 962-1040
A knob typed field R T names a field of a record R. field_ref_record_fields finds that record's fields. It defines closures: shaped builds name and type pairs from definitions, knob_text reads another knob's literal default, and entity_fields reads an entity but drops columns merged in from imported atoms. A closure is a function value that captures variables from its scope.

The function then handles the forms in turn: inline properties, the entity sigil, the entity of a knob, the payload of an event named by a knob, a plain entity name, and a record alias. Question mark operators return None early when something is missing, which is how Rust propagates an Option.

## Checking field names
Lines: 1041-1285
check_field_ref_knob handles a single field knob, a list of them, or nested lists and records. nested_field_refs walks a value alongside its definition and collects each string that sits where a field name is expected, with lifetimes tying the output to the inputs.

fetch_includes decides whether a fetch in the trait includes a relation, looking at a literal list or at the default of the config knob the include option reads. related_entity_field allows one dotted step through a relation, but only when a fetch of the trait includes that relation. Its return type is a nested Option of Result, so the caller can tell not applicable, valid and invalid apart.

check_field_ref_names matches each name against the record fields and the related field, and reports ConfigFieldRefUnknown or ConfigFieldRefTypeMismatch. The fits closure uses assignable from type_compat to compare shapes.

```mermaid
flowchart LR
A[check_field_ref_knob] --> B[check_field_ref_names]
B --> C[field_ref_record_fields]
B --> D[related_entity_field]
D --> E[fetch_includes]
```

## Default shapes
Lines: 1286-1603
names_a_record, union_alias_members and union_member_tag read the alias shapes in scope and turn union members into scalar tags. check_union_alias_default reports when a default fits no member.

check_config_default_shape is the main shape checker for a knob. It returns early for bindings, with the entity and payload exception, and for computed values. It then handles in order: a Map tag, a tuple tag, a list tag, a union with string arms, a closed string enum, and a named struct whose shape lives in properties. For a struct it builds a root FieldDefinition so a self-referencing property can find its ancestor. It reports a missing required field only for a record. Finally it calls check_primitive_shape.

## Ancestors, tuples and payload members
Lines: 1604-1800
config_field_root_alias_name strips array and Map wrappers to get the alias name. root_ancestor_map seeds a HashMap from that name to the declaring schema, so a recursive back-reference can be followed.

check_tuple_shape requires an array of the right length and checks each slot with zip. check_payload_of_member handles a member typed with the payload of a sibling member: it reads the sibling's event name, finds the declared payload, rejects unknown keys and checks the rest as an object shape.

check_field_def_shape is the recursive checker for a FieldDefinition. It defers computed values and null for nullable fields, then matches on FieldType.

```mermaid
flowchart LR
A[check_config_default_shape] --> B[check_field_def_shape]
B --> C[check_tuple_shape]
B --> D[check_payload_of_member]
B --> E[check_primitive_shape]
```

## Union values
Lines: 1801-1960
The Union arm of the match is the tagged union check. A back-reference with only values re-enters the ancestor map. A non-object value is accepted if any variant fits. For an object, select_union_variant picks a variant by its discriminator and returns a UnionVariantChoice enum. The code matches each case: Matched, Deferred, Ambiguous, Malformed and NoMatch. A matched variant is closed, so extra keys are errors. Tuple and Array arms follow.

## Objects, enums, events and relations
Lines: 1961-2258
The Object arm checks each declared property when present, uses the payload member check where a sibling is named, and reports a missing required field. The default arm handles leaf values. It checks union arms, closed enums, event typed members against the orbital's events, event address members, and relation fields. A to-many relation must default to null or an array of id strings. Other types are mapped to a tag and passed to check_primitive_shape.

## Primitive checks and the first tests
Lines: 2259-2395
sexpr_kind returns a static string for each SExpression variant, one match with no fallback. iso_literal_is parses a string as a date or date time. check_primitive_shape compares the type tag with the value kind. Unknown tags pass because other validators cover them. A failed check on an object adds the TYPED_ALIAS_ARRAY_HINT constant as a suggestion.

The test modules start at cfg(test). node_config_tests build config fields from JSON and check that a node array passes and a computed call is skipped.

## Event and entity default tests
Lines: 2396-2700
event_config_tests run the whole validator on small JSON schemas. One test shows a dotted value is an address. Others loop over primitive tags with bad and good defaults, check nullable defaults, record defaults and the none word. They use format strings with doubled braces to build JSON.

struct_event_field_tests begin here with a helper that builds an item actions knob. These cover the rule that an item action may name a transition of a sibling trait.

## Struct event and binding tests
Lines: 2701-3240
The struct event tests check own transitions, sibling transitions, invented names, an empty string as a default off outlet, forwarded config values and a non string member.

reference_binding_type_tests set up entity and payload traits and check that a number bound to a string knob is an error, that a wider pattern union silences it and that a narrow one does not. The field knob tests check names of entity fields, of fields one step through a relation, of event payloads and of record aliases. They show that merged columns are refused and that a fetch must include the relation.

```mermaid
flowchart LR
A[Entity binding] --> B[Knob type]
B -->|fits| C[Silent]
B -->|differs| D[Mismatch error]
```

## Recursive types, required members and effect addresses
Lines: 3241-3600
recursive_type_literal_tests build a MenuItem struct by hand to prove that a depth three literal is walked through the ancestor map and a typo three levels down is caught.

required_member_tests show that a config default must carry every required member and that a union with a primitive member takes that primitive. effect_event_address_tests use a service registry fixture to show that a stale address in a call-service argument is an error and a declared input passes.

## Top level addresses, tuples and aliases
Lines: 3601-3800
top_level_event_address_tests show that a top level event parameter typed as an event address is checked in the same way, that a bare name is rejected and that bindings are left for runtime. tuple_shape_tests check arity and slot types for both a struct member and a knob.

## Named alias and payload member tests
Lines: 3801-3998
named_alias_required_member_tests check that a named or anonymous record default missing a required member is refused and that a tagged union is not treated as a record. payload_of_member_tests check that a payload fits the event named by the sibling, and that unknown events and non literal siblings defer.

## The union_arms helper and how the crate uses this file
Lines: 3999-4009
union_arms is a small helper placed after the tests. Given a values list and a properties map, it returns the pairs of arm name and definition, or None when a closed string enum has no arms. It uses the question mark operator on Options and then_some to wrap a non empty result.

The rest of the validation phase calls validate_all_config_types and validate_all_entity_field_defaults. Other modules in the crate use the pub crate items: EventScope, check_field_def_shape, check_primitive_shape, config_declared_kind and the event name helpers. The context, error codes and binding resolver are defined elsewhere.
