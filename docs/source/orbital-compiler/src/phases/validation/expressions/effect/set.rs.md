## What this file is for
Lines: 1-115
This file holds the validation of the set effect, and it also owns a few shared types that other effect validators use: EntityFieldMeta, BindingTypes and ExprReturnCtx. It sits in the effect folder of the compiler's expression validation phase.

The first function is validate_set_value_type, a backstop for raw .orb programs. For a call of the form set @entity.X ?payloadField it compares the declared type of the entity field against the declared type of the payload field. The .lolo front end catches the same mismatch at author time, so this pass matters for IR that did not come through it.

The function is a chain of early returns using let-else. It needs at least three items, an entity target that set_entity_field accepts, a payload read that payload_field_ref accepts, and metadata for both sides. Both sides must carry a known declared type or nothing fires. The comparison itself calls oir_type_satisfies_with_named from orbital_core_base::type_compat with a closure named resolve. A closure is an anonymous function that captures variables from its scope, here the optional schema, and it lets the type relation look up named struct types on demand.

On failure it adds a SetValueTypeMismatch error. The suggestion is chosen by an if-else expression: one text when the payload field is optional on the event, one that explains a relation field is populated by persist and never set, and a general one. Wrapping the whole choice in with_suggestion shows that if is an expression in Rust and returns a value.

```mermaid
flowchart LR
A[validate_set_value_type] --> B[set_entity_field]
A --> C[payload_field_ref]
A --> D[oir_type_satisfies_with_named]
A --> E[guard_narrows_into]
```

## Guards and unresolved knobs
Lines: 117-228
guard_narrows_into answers whether the transition's guard makes a payload read fit the declared type. It needs the full BindingTypes, because without them a payload field reads as its bare kind and would pass for the wrong reason. It lowers the guard with lower_sexpr, builds an OirExpr::Binding for the payload field, makes an ExprReturnCtx and asks type_infer::admits whether the read fits under the condition.

validate_set_required_field_from_optional_knob catches a set whose value is still the literal token @config.knob after inlining. That means no default or call-site value resolved the knob, and the kernel would refuse the null it writes into a field that declares no null. The function first filters out everything except a set of an entity field, skips optional or unknowable shapes with matches and is_unknowable, then uses strip_prefix with a filter to read the knob name. It adds a SetRequiredFieldFromOptionalKnob error with a suggestion naming the trait and the knob. It is called from the same effects walk as validate_effect, which is defined elsewhere.

## The return type check
Lines: 230-492
validate_set_return_type handles a set whose value is an operator expression, a record literal or null. It infers the value's type through the shared type_infer derivation and rejects it when it is incompatible with the field's declared type. An unknowable inferred type never rejects, so the check cannot give a false positive.

It first decides whether the value is worth checking: reading another entity field, a numeric literal into a number field, or an array, object or null form. Then it checks a null written into a never-null slot through null_written_into_never_null_slot. When the value is an object literal and the field is a Struct, it computes the missing required fields and the misfit fields with iterator chains of filter, map and filter_map, and reports a SetReturnTypeMismatch with the reason built from those lists. The question mark inside the filter_map closure returns None early for a field that does not lower.

When the field is a Reference to another entity, the code checks relation writes, undeclared field names in a written record, a null inside a record and a record that does not match the entity's fields. It builds a partial struct by cloning the fields and clearing required, so only types are compared. The last branch handles the general case through expr_return_incompatible_given, and the relation suggestion teaches why a list of a persistent entity type is a relation.

```mermaid
stateDiagram-v2
[*] --> Gate : value form
Gate --> Skipped : scalar or literal
Gate --> RecordCheck : object into struct
Gate --> RelationCheck : reference field
Gate --> General : other forms
RecordCheck --> [*]
RelationCheck --> [*]
General --> [*]
```

## Persist rows and the shared helper
Lines: 494-636
validate_persist_row_types applies the same check to persist create, upsert and update. It destructures the call with a tuple pattern, finds the entity definition, builds its field map with entity_field_type_map and checks each array-form field value against the declared type. Literal values are left to a lint in std, as the comment says. The attribute allow clippy too_many_arguments silences the lint on the long parameter list.

null_written_into_never_null_slot is generic over a type C bounded by the TypeCtx trait: a generic function with a trait bound accepts any context that provides the needed methods. It lowers the value and calls type_infer::null_at_declared_slot.

expr_return_incompatible is compiled only under cfg(test). expr_return_incompatible_in_ctx forwards with no guard, and expr_return_incompatible_given is the single shared derivation. It lowers the value and the guard, returns None if admits is true, otherwise infers the type, optionally under the condition, and returns None again for unknowable types or types that are a subtype without needing a cast. Otherwise it returns Some of the inferred type.

## Comparison operands and the context struct
Lines: 638-736
validate_comparison_operands implements ORB_X_COMPARISON_OPERAND_TYPE_MISMATCH. An ordering comparison whose operands infer to a number on one side and a string on the other is an error, because the JavaScript runtime coerces, compiled TypeScript does not typecheck, and Rust compares kinds. collect_comparison_mismatches recurses through arrays and uses a slice pattern, an array pattern with a head string and two operands, to spot a binary comparison.

operand_kind returns a static string, number or string, or None. Numbers and plain strings are decided directly; other operands are resolved with resolve_sexpr_standalone and inferred. Optional types are unwrapped by matching on OirType::Optional, and the semantic string types such as Email and Date count as string.

ExprReturnCtx is a struct with a lifetime parameter, so that its fields can hold references into maps owned by the caller. It carries the entity field map, the payload field kind map, an optional BindingTypes and an optional schema.

## ExprReturnCtx as a type context
Lines: 738-974
The impl of crate::type_infer::TypeCtx for ExprReturnCtx makes the struct usable by the inference code. A trait impl with an anonymous lifetime written as 'static-free angle brackets tells the compiler the impl holds for any lifetime of the borrowed maps.

binding_type resolves a binding to an OirType. The user, config and local roots read from BindingTypes when available. For entity and payload it builds a record from the declared fields, adding the system fields id, createdAt and updatedAt when the full types are present, and with only the old maps it keeps only primitive payload fields from the PRIMITIVE_KINDS constant array. It then calls signature::type_at_path to walk the path.

object_literals_are_exact, may_be_absent, delivery_payload and prev_delivery_payload answer smaller questions from the same data. entity_type builds a struct from an inline entity or an expects declaration of the orbital, matching on EntityRef and ExpectDeclaration variants. named_type and declared_type consult the schema and the language's program types.

## Binding types and field metadata
Lines: 976-1149
BindingTypes is a Debug and Clone struct with the full declared types a transition reads: payload fields, the viewer, config knobs, the payload shared by listened events, the optional payload names, enclosing let locals and trait type parameters. Its methods type_optional_payload, record_of, payload_struct and config_struct turn maps into Struct types, sorting field names so output is stable.

set_entity_field and payload_field_ref are small helpers that return an Option of a string slice borrowed from the input, using strip_prefix. EntityFieldMeta holds the flat type tag, the structural OirType shape, and the required and defaulted flags. entity_field_type_map and field_type_map build these maps from FieldDefinition values, skipping nameless fields with filter_map.

field_type_str maps every FieldType variant to a lowercase string and returns a Cow, a clone-on-write string that borrows static text or owns a formatted one. The match is exhaustive with no wildcard, so adding a FieldType variant forces a change here.

## Tests for set, persist and bindings
Lines: 1151-1719
The return_type_tests module exercises persist_row_errors with entity definitions built from JSON. It shows that an optional element read must say its absence is handled, that expressions of another type are refused, and that literals are left to the lint. Further tests cover numeric literals fitting a sized type such as u8, record literals with missing required fields, union fields taking parsed times, and json/parse over list and struct aliases.

Simple operator tests show str/concat into a number field errors, bytes operators fit bytes fields, and input-dependent operators like object/get never reject. Other tests check binding_type for an array field, expected entities and identities as declared row types, and that a language program type is declared unless a local one shadows it. Each case is paired with a control that must pass.

```mermaid
classDiagram
TypeCtx <|-- ExprReturnCtx
ExprReturnCtx --> BindingTypes : types
ExprReturnCtx --> EntityFieldMeta : entity
```

## Remaining test modules and how the crate uses the file
Lines: 1721-2442
Three more test modules follow. required_field_from_optional_knob_tests checks that an unresolved config token into a required or non-null field errors, that optional fields and resolved literals pass, and that non-set effects and unknown fields are skipped. comparison_operand_tests builds S-expressions with tiny helpers a and st and checks number against string, nested comparisons found once, @now as text, and unknown sides never rejecting.

set_value_type_tests checks guards that prove presence narrowing a payload set, the declared-optional payload rule, a default that fell through proving presence, record and alias payload fields, and that a string never fills a call key field. absent_entity_read_tests shows that reading a non-required, non-defaulted field types as optional and that an unguarded set of it into a non-null field is refused.

The rest of the crate uses this file through the pub(crate) functions validate_set_value_type, validate_set_return_type, validate_persist_row_types, validate_comparison_operands and the shared expr_return_incompatible_given, and through the types ExprReturnCtx, BindingTypes and EntityFieldMeta. The sibling operator_args module imports the context and binding types from here.
