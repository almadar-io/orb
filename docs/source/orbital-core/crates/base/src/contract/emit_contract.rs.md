## What this file is for
Lines: 1-39
This file states what an effect puts on the event bus when its emit success or failure fires. The header gives the payload invariant: an event's declared payload type is its access path. Declare Survey and the payload is the row, read as a bare field name. Declare a record with a row field and it is read through that field. A field in the type that the payload does not carry reads as undefined, while reading fewer fields than are emitted is fine, so the rule is that declared fields must be a subset of produced fields.

The module is the one place that answers what an operator emits, for both compiler layers. It sits in orbital-core because the lolo crate (L1) and the compiler crate (L2) are siblings, and a check both need lives in the crate they share. L1 knows one file and can decide a call site whose entity is a literal there. L2 knows the whole program after inlining. The header adds that the contracts also appear in the registry file canonical-operators.json, and that the compiler carries a test asserting the two agree.

The imports bring in a HashMap, registry lookups such as get_operator and the OperatorTypeRef types, OsOp and OnceLock from the crate's sync module.

## Payload types
Lines: 40-92
ProducedPayload is an enum with four variants. EntityRow means the persisted row itself, flat. Fields holds a static slice of names, written as &'static [&'static str], a borrowed array that lives for the whole program. Shape holds a slice of ShapeField values. Opaque means not decidable here, and the comment says callers must treat it as do not check, not as produces nothing. That is a design choice: an unknown must never produce a false finding.

ShapeField is a Copy struct with a name, a type name, nested fields, an open flag and a required flag. Because it holds slices of itself, nested shapes are plain static data. Two const fn helpers, field and required_field, build one. A const function can run at compile time, which lets the long shape tables below be declared as constants.

CallVariant has a lifetime parameter 'a. Its variants are Plain, StdinStream and PersistAction carrying a borrowed string. It distinguishes call sites within one operator's contract, such as the persist action keyword.

```mermaid
classDiagram
ProducedPayload <|-- EntityRow
ProducedPayload <|-- Fields
ProducedPayload <|-- Shape
ProducedPayload <|-- Opaque
Shape --> ShapeField : slice
```

## The shape tables
Lines: 93-256
A long run of public constants describes payloads. PERSIST_DELETE_FIELDS and FETCH_WRAPPER_FIELDS are slices of names. PAGE_FACTS_SHAPE and a family of browser tab shapes are slices of ShapeField built with the field helper, for example the tab list returning tabs and a key. TAB_FAILURE_SHAPE and MODEL_FAILURE_SHAPE give the failure shapes, with kinds described in their comments.

tab_success_shape matches on the TabOp enum, defined in the tab module, and returns the right constant for each of eleven operations. The match has no wildcard, so adding an operation forces an update here.

Other constants cover prompt and embed replies, random bytes, access checks, credential failures, identity sign-in, theme, keyed call failures, persist and fetch failures, substrate failures and the persist batch. Some use required_field for the error text, and the comments tie them to kernel builders that always set it. The constants are ordinary data, so a reader can see every contract in one place.

## Shapes read from the operator table
Lines: 257-352
OsContract is a private struct with three payloads: the final success, each stream event and the answer when called without an event route. table_payload turns a declared type from the operator registry into a ProducedPayload. A let else returns Opaque when nothing is declared, and a second let else panics with a message if the declared payload is not an object, because that would be a table error.

shape_of_fields converts a map of declared fields into a static slice. It sorts the names, and for each builds a ShapeField with Box::leak. Box::leak takes a heap value and gives back a reference that lives forever, so the result is &'static. That trades a one-time allocation that is never freed for static lifetimes. nested_open and nested_shape recurse through object and array declarations.

credential_success and os_contract cache their results in a static OnceLock, a cell that is filled the first time and then read without locking. get_or_init runs the closure once even with several threads. Each looks up an operator by position in a fixed list, CREDENTIAL_OPS or OsOp::ALL.

```mermaid
flowchart LR
A[operator table] --> B[table payload]
B --> C[shape of fields]
C --> D[os contract]
C --> E[credential success]
```

## The public lookups
Lines: 353-474
success_payload takes an operator name and a CallVariant. It tries OS operators first, then tab operators, then credential operators, and finally a match on the name. For persist it nests a match on the variant, using string patterns with an or-pattern inside the PersistAction, so create, upsert and update give EntityRow, delete gives the tombstone fields, and batch gives the batch fields. A plain persist gives Opaque, and the comment says guessing create would compare against the wrong contract.

failure_payload does the same for failures and takes a keyed flag. Match arms with guards, such as one ending in if keyed, pick the keyed shape, and a final arm with a guard checks agent port and program host operators. message_payload returns the event payload of a streaming OS operation. Its match on the operator with only a wildcard arm is a one-arm match that always gives Opaque.

undeclared_reads implements the rule. It takes the declared names, the produced payload and the row's own field names, and returns the declared names the payload does not carry. Opaque returns an empty list. An EntityRow with no known entity fields returns an empty list too, so an unresolved entity yields no false findings. A lifetime 'a ties the returned names to the declared input. The declared names are filtered with contains.

## Tests and how the crate uses the file
Lines: 475-815
The tests are grouped by contract. They check that binary OS reads declare bytes, that device calls declare an integer value or an IRQ, and that stdin success depends on the variant. They check that every tab operation emits its shape and the typed failure, that keyed socket answers carry a key, that identity, theme and host effects emit their closed payloads, and that on-device model effects do. Two tests compare the code against the operator table so drift fails the build: every OS payload and every credential payload matches what the table declares.

Others check the persist rules: create and update emit the row flat, delete emits a tombstone, an actionless persist is not guessed, fetch emits the data wrapper, and a declared row wrapper on a created entity is reported. Declaring a subset is legal, and an unresolvable entity gives no findings. Failure tests cover persist, batch, fetch, agent ports, keyed failures and call-service. A final test checks that only failures whose kernel builder always sets error mark it required.

The rest of the crate uses this file through success_payload, failure_payload, message_payload and undeclared_reads. By the header, the lolo and compiler layers call them for their payload checks, though those callers are defined elsewhere.

```mermaid
flowchart LR
A[success payload] --> D[undeclared reads]
B[failure payload] --> D
C[message payload] --> D
D --> E[declared names not produced]
```
