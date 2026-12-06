## What this file is for
Lines: 1-28
This module supplies the operator side of the payload invariant: an event's declared payload type is its access path. The declared side is already a list of PayloadField. This file builds the produced side by lowering what an operator really puts on the bus into the same list of PayloadField, so the emit_payload pass can compare the two in one vocabulary.

The module comment states a design rule that runs through the whole file: whatever the module cannot decide returns None, and None means no check. It never guesses a shape. The imports bring in the shared emit contract functions and types from the core base crate, the OirType, schema types, the operator lookup from the embedded data, and entity_field_type_map from the sibling effect module.

## Call site helpers
Lines: 29-93
call_site_entity finds the entity name a call names, using each operator's own argument layout. A match on the operator name picks an index, and the persist arm itself matches on the next argument so the four element form with an action keyword and the legacy three element form are told apart. Returning None from inside a match arm with return shows early exit inside an expression.

persist_action returns a borrowed string slice, so the lifetime is tied to the argument slice, or None for the legacy form. narrow takes an explicit lifetime a and returns a reference into the operator's produces type. A let-else on a union returns the input unchanged for non unions. For persist the union is ordered as create or update row, delete result, batch summary, and the question mark operator on persist_action gives up when the action is unknown.

```mermaid
flowchart LR
A[call_site_entity] --> B[produced_payload_for]
C[persist_action] --> D[narrow]
D --> B
```

## Tests for narrowing
Lines: 95-220
The test module builds an OperatorTypeRef from JSON and checks narrow. A persist create or update narrows to the row branch, delete to the deleted branch and batch to the count branch. Controls show that an unknown action or another operator is not narrowed, because a union of another operator is still undecidable.

A second group uses an operator with a resultByOption selector. A literal option value selects the result the table declares for it, an absent option answers the declared return type, and a computed or undeclared option value claims no result. The test then checks that the selected result is the shape the event is judged against by calling program_result_payload, defined later in the file. The tests lean on small helper functions that parse a call into a vector of SExpression and use panic in the other arm of a match.

## Lowering types to payload fields
Lines: 222-330
field_shape turns one OperatorTypeRef into a type string, an optional list of properties and an open flag. The type reference is an enum with a primitive case and a tagged case, and a nested match covers entity, array, object and a catch all arm that returns any. The array arm recurses and wraps the inner type in square brackets with format. An entity the call site could not resolve is permissive: it becomes any.

object_payload_fields maps a HashMap of fields into a Vec of PayloadField and sorts by name, since hash map order is lost on parse and stable diagnostics need a fixed order. The open flag becomes additional_properties through bool::then, wrapped in Shared. entity_payload_fields builds the flat fields of an entity from entity_field_type_map, so both sides speak one alphabet. scalar_field builds a bare field and is visible to the parent module only, which is why emit_payload tests can call it.

## Registry and contract shapes
Lines: 332-446
keyed_call_service_payload builds a keyed call-service success payload from the service registry, adding a key field. A let-else destructures a tuple of two borrowed arguments, and the question mark operator returns None when either is missing. shape_fields converts a core owned ShapeField slice into PayloadField values, recursing into nested fields and marking required and open ones. produced_to_fields is a match on ProducedPayload: a shape and a list of names give fields, while an entity row and an opaque payload give None.

page_facts_payload keeps the available field and the facts the call requested, collecting the argument words into an Option of a vector with collect, which returns None if any word is not a string. random_bytes_payload gives value plus key when keyed. The public produced_payload function computes whether the call has a key and returns a Result of an Option, so a language data fault is an error while an undecidable shape is Ok(None).

```mermaid
flowchart LR
A[produced_payload] --> B[call_has_key]
A --> C[produced_payload_for]
C --> D[shape_fields]
C --> E[field_shape]
```

## Choosing the produced payload
Lines: 448-624
produced_payload_for is a chain of early returns. Operating system ops, tab effects, credential admin ops and a list of named operators take their success payload from the shared emit contract. Page facts, random bytes and call-service have their own builders. Everything else is looked up in the operator registry: substrate operators with no declared produces get a result wrapper, and the rest take the produces type, narrowed to the branch the call takes. A bare entity row is the whole payload with its fields at the root, which is why a declared row wrapper is wrong. An object produces its fields, with a key added for a keyed fetch. Any other shape gives None.

program_result_payload builds the result field of a program host or substrate op, adds a text field for agent port operators and a key when keyed. with_declared_names replaces type names the table does not spell with the shape the program or language declares, using a callback passed as a dyn Fn reference and a collect into an Option of a HashMap. declared_shape converts an OirType into the table language. names_unspelled_type is a small recursive predicate.

## Keys and failure payloads
Lines: 626-720
call_has_key decides whether a call carries a non null key. For operating system ops it splits the argument envelope with a core function that can fail, so the function returns a Result. Other operators use call_has_key_outside_os, which has one arm for page facts, random bytes and fetch, one arm with a match guard for agent port and program host operators, and a default arm that checks the last argument. The reverse iterator with skip and find_map finds the options object that has an emit block.

stdin_has_message_route and with_os_key handle the stdin stream variant and the key field for operating system ops. produced_failure_payload and produced_message_payload are crate visible and return the failure and onMessage payloads through the shared contract functions. emit_payload calls produced_payload, produced_failure_payload and produced_message_payload from validate_emit_success_return, and uses scalar_field in its tests.
