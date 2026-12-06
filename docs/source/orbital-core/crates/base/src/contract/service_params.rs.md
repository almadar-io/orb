## What this file is for
Lines: 1-18
This module checks a call-service request against its service contract before the call is made. One function serves two callers: the runtime, which has JSON values whose kinds are all known, and the compiler's static check, which knows only literal kinds and treats bindings and computed values as dynamic, never type-checking them. The contracts are the ServiceRegistryData that the language reader already loads, defined in the language registry module. It sits in the contract part of the base crate of orbital-core.

The file imports EmbeddedServiceParam and ServiceRegistryData, serde_json's Value, BTreeMap and the fmt module. RESERVED_ENVELOPE_KEYS is a const array of four keys, emit, onSuccess, onError and timeout, which belong to the call-service form itself and are never action parameters.

## ArgKind and the argument map
Lines: 20-71
ArgKind is an enum describing what is known about one supplied argument: Undefined, Null, String, Number, Boolean, Object, Array, and Dynamic for a value not known until run time. It derives Debug, Clone, Copy, PartialEq and Eq, so it is cheap to copy and compare. of_json matches on a serde_json Value and gives the kind, and as_str returns a static name for messages. A match must cover every variant, so adding a variant forces both functions to be updated.

Args is a type alias for a BTreeMap from parameter name to ArgKind, which keeps iteration sorted. args_of_json turns a JSON object into that map with an iterator map and collect, cloning each key.

```mermaid
flowchart LR
A[JSON value] --> B[of_json]
B --> C[ArgKind]
D[args_of_json] --> E[Args]
C --> E
```

## Which declared types are checked
Lines: 73-101
checkable_type reads a declared TypeScript-flavoured type string and returns the kind it requires, or None for types that are deliberately unchecked, such as named types. It trims the text and matches on string literals, with match arms guarded by conditions: a name ending in square brackets is an array, and one starting with a quote is a string literal type. checkable_param first tries the type string, then falls back to the param's shape: a param with properties or a map value is an object and one with items is an array. Option or_else runs the fallback only when the first answer is None.

## ParamIssue and its messages
Lines: 103-162
ParamIssue is an enum of the ways a call disagrees with its contract. Its variants carry data of different shapes: UnknownService, UnknownAction, UnknownParam with the list of declared names, MissingRequired, and TypeMismatch with expected and actual kinds. The method param gives the name each issue is about, using an or-pattern that binds the same name in three variants.

The Display trait is implemented by hand. fmt takes a formatter and returns fmt::Result, and write! builds each message. A trait implementation lets an issue be printed or turned into a string with to_string.

```mermaid
classDiagram
ParamIssue <|-- UnknownService
ParamIssue <|-- UnknownParam
ParamIssue <|-- MissingRequired
ParamIssue <|-- TypeMismatch
```

## Validating a call
Lines: 164-247
declared looks up the parameter list of a service action. Its signature has a lifetime parameter, so the returned slice borrows from the registry. It returns a Result of an Option: an error when the service or the action is unknown, and Ok of None when the service is declared only, with no actions, because its calls are unchecked.

validate_params takes the registry, service, action and argument map and returns a Vec of issues. It first reports unknown params, in sorted order, skipping the reserved envelope keys. Then, for each declared param in declared order, it reports a missing required param or a type mismatch. An Undefined argument counts as absent, found with copied and filter on the Option. A Dynamic argument counts as present and is never type-checked. let-else is used to leave the loop body early.

```mermaid
sequenceDiagram
participant Caller
participant validate_params
participant declared
Caller->>validate_params: registry, service, action, args
validate_params->>declared: look up params
declared->>validate_params: params or issue
validate_params->>Caller: Vec of ParamIssue
```

## Tests and how the crate uses it
Lines: 249-638
The tests build small registries from JSON with parse_service_registry_data and helper functions call and params_of. They cover map and object params, shape-declared params, missing params in declared order, wrong types, valid calls, unknown keys, reserved envelope keys, undefined arguments, dynamic arguments, and literal union and boolean types. Some comments name TypeScript test files these tests mirror.

The last tests run over the installed contracts from baked_service_registry. They stub a call from each action's required params and expect no issues, expect an empty call to produce exactly as many issues as required params, and check the hosting rollback contract. The runtime and the compiler's static check, defined elsewhere, both call validate_params.
