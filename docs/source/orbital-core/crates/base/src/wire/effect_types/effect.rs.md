## What this file is for
Lines: 1-18
This file defines the Effect type, the intermediate representation of side effects that every host executes. A state machine transition produces a list of effects, and each host decides how to run them. The file lives in the effect_types folder of the base crate's wire module, and it starts with use super::star, which pulls in the names the parent module re-exports: Value, ValueMap, Shared, FetchEmit, LogLevel, OsOp, PersistOperation and others. Those are defined elsewhere, not here.

NavigateOperands is a small struct for the optional third argument of a navigate call. It derives Debug, Clone, PartialEq, Default, Serialize and Deserialize, and its one field is an Option of Value with two serde attributes: default fills in None when the field is missing, and skip_serializing_if leaves it out of the output when it is None. That pair keeps the wire shape compact and backward compatible.

## The Effect enum
Lines: 12-255
Effect is an enum with a variant for each kind of effect. The serde attribute tag = "type" with rename_all kebab-case makes it an internally tagged enum: each value serializes as an object whose type field names the variant, such as render-ui or call-service. An enum in Rust is a sum type, a value is exactly one variant and each variant carries its own fields, and the compiler forces a match to cover them all.

The first group is data and kernel effects. Emit sends an event to the bus, Set writes a binding by path, and the path uses Shared of String, a type defined elsewhere. Persist carries an operation, entity type, data, an optional id, an optional emit and an optional row guard, and PersistBatch carries many operations in one effect. CallService names a service and method with args, an optional key expression and optional completion events. CancelCall aborts a keyed call. RandomBytes asks for host randomness, and the doc says it is journaled.

The second group is host asks: Os, CredentialStatus, CredentialForget, CredentialConnect, CredentialAdmin and AccessCheck. Several are labeled server-only in their comments. Most carry the same pair of optional fields, key and emit, so completion routing is uniform.

The third group is client effects: RenderUi, Navigate, NavigateBack, Spawn, Despawn and Log. Navigate holds a path Value, optional params as a ValueMap and the options from NavigateOperands. NavigateBack has no fields, a unit variant.

Fetch is the largest variant. It names an entity type and optionally an id, a filter, limit, offset, order_by, include list, a deliver mode, a total mode, a nearest vector search and a key and emit. The comment says the expression fields are evaluated at execution time, so they stay as Value, not as resolved data. Finally the Browser variants and Custom close the enum. Custom carries a name and arguments for substrate operators, so the enum can extend without a new variant.

```mermaid
classDiagram
Effect <|-- Emit
Effect <|-- Persist
Effect <|-- CallService
Effect <|-- Fetch
Effect <|-- RenderUi
Effect <|-- Custom
```

## Match-driven accessors
Lines: 257-354
CLIENT_EFFECT_KINDS is a constant slice of static string slices listing the four client-targeted kinds. The comment says every client shell must handle each one and that a test keeps it in sync with client_kind.

The impl block starts with emit_slot, which is visible only inside the parent module because of pub(super). It returns Option of a mutable reference to the emit field: the match binds emit by mutable reference through the or-pattern joining sixteen variants with a pipe, and returns None for the rest. Binding the same name in every alternative of an or-pattern works only because each has the same type, here Option of FetchEmit.

emit_routes does the same with a shared reference and as_ref, giving callers read access to the declared completion events. call_key returns Option of a string slice. It borrows from the key Value, using and_then with Value::as_str, so a key that is not text gives None. Both matches list every variant explicitly instead of using a wildcard, so adding a new variant to Effect forces the author to decide here what it does. That is a deliberate use of exhaustive matching.

```mermaid
flowchart LR
A[Effect value] --> B[emit_slot]
A --> C[emit_routes]
A --> D[call_key]
B --> E[Mutable emit]
C --> F[Shared emit]
```

## Operator names and the client split
Lines: 356-399
operator returns the registry name of the operator an effect came from, as a string slice tied to the borrow of self. For Os, CredentialAdmin and BrowserTab it asks the inner op for its name, and for Custom it returns the stored name. Persist and PersistBatch share the name persist.

client_kind returns Option of a static string and uses a wildcard arm, since only four variants are client effects. The comment calls it the one place that defines the client and server split. Event responses select client effects with it, the server route encodes the wire tag with it, and the shells are checked against CLIENT_EFFECT_KINDS. The test that keeps both in step is in a different file.

Other files in the effect_types folder, such as parse.rs and result.rs, are defined elsewhere. They build and consume these Effect values, but their code is not visible here.
