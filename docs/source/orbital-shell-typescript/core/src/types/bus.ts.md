## What this file is for
Lines: 1-25
This file defines the canonical event shapes for Almadar's cross-package event bus and the wire grammar between client and server. The header says it was hoisted into core so the UI package, the runtime and generated code agree, replacing two earlier divergent event definitions. It sits in the types folder of the TypeScript shell's core package.

The imports are many. They bring in zod, schemas and types from the expression, identity, row-set, entity, user and effect-result modules, and a long list of generated kernel wire types. The export type statement re-exports several of those wire types so callers import them from here. This follows the project rule of one copy of each wire type, generated from the kernel.

## Marker aliases and phantom brands
Lines: 26-134
EventKey is a plain alias of string that marks a declared event key. The comment says the pattern-sync tool finds it by type identity and writes kind event into the pattern registry. EntityFieldName, RowFieldName and VisibleText are marker aliases of the same kind. RowFieldName takes an unused type parameter constrained to string.

EventEmit and EventListen are phantom-typed brands. Each is string intersected with an object that has an optional readonly property typed by the parameter P. Because the property is optional, a plain string literal is still assignable, so authors and callers see no change. But the type P rides along for pattern-sync to read, so the registry can record the payload shape. The comment notes EventListen is reserved and unused in the UI package so far. A note explains that older entity-inlet brands were removed in favour of the single EntityRow type.

```mermaid
flowchart LR
A[EventKey] --> B[kind event]
C[EventEmit] --> D[emitPayloadSchema]
E[EventListen] --> F[listenPayloadSchema]
```

## Bus events and their zod twins
Lines: 136-210
BusEventSource, DeliveryRecord, DispatchLog and EmittedEvent are re-exported wire types. The file defines their zod twins, each annotated as z.ZodType of the type with a second parameter of object. A comment explains why: when a schema nests a branded-id field built with a refine, its parsed input is a plain string, so the default type, where input equals output, would not type-check. Object is what the wire carries, and the comment says never unknown.

BusEvent is the event flowing on the bus: a type, an optional payload, a timestamp and an optional source. BusEventListener is a function type taking an event, and Unsubscribe is a function type returning nothing.

## Client effect tuples
Lines: 212-291
ClientRenderUITuple is a tuple type of the literal render-ui, a slot string and a JSON object or null. ClientNavigateTuple is a union of three tuples with 2, 3 and 4 elements, ClientNavigateBackTuple has one element, and ClientHostAskTuple covers a host-ask with an optional completion. A tuple type fixes the length and the type at each position. ClientEffectTuple aliases the generated ClientEffect.

Each tuple has a zod twin built with z.tuple, and the variable-arity ones are unions of fixed-arity tuples. HostAskCompletionSchema is strict. ClientEffectTupleSchema is a union of the four schemas, annotated as a ZodType of ClientEffectTuple so the compiler checks the twin against the wire type. The comments note that server-only effects such as persist never travel in this tuple form.

## Dispatch wire and host ports
Lines: 293-389
LIFECYCLE_EVENTS lists INIT, LOAD and the dollar-MOUNT event, and UNMOUNT_EVENT is the wire-only leave event. normalizeEventKey strips the UI: prefix and tickEventKey builds the dollar-TICK name. LifecycleEvent is derived from the tuple. MountSeedSchema pairs a trait with a lifecycle event using z.enum.

ExternalInputRequest describes a request on the outside-client input channel, and the comment says only events the trait declares as an external input are dispatched. EventStreamItem is a discriminated union on type, with event, effect, complete and error variants, and its schema uses z.custom for the complete case with a type guard from the wire module. DispatchRequestOutcome is a union on the ok field: a success with a response or a failure with an error, code and status.

ServiceHostPorts is an interface a host lends to one service call, so the service can act in the running app as the caller. It carries the calling orbital and trait, the declared inputs, readable entities and methods to dispatch an input and read an entity. Several members are optional, marked with a question mark: dispatchRequest, deliverInbound, trace and resolveRows, and a host that cannot serve them leaves them out. The comment says every dispatch is a full ordinary dispatch with guards, policies and listens. message delivers one message to the caller's tab.

```mermaid
stateDiagram-v2
[*] --> event : emitted
event --> effect : client effect
effect --> complete : response
event --> error : failure
```

## Registration, live broadcast and use in the crate
Lines: 391-448
ServerTopology is a union of stateless and stateful, with a zod enum. The comment says stateless means the client carries circuit state on every request. OrbitalRegisterResponse is the answer from the register route and has an optional topology, so a server that predates the declaration can be told apart. LiveBroadcastItem is one persist-envelope success emit relayed to every other connected client, and it holds an event, an optional payload, a source and the origin client id, which the transport excludes. Both have zod twins.

The runtime, the UI package, generated code and the server transport import these types and schemas. The kernel wire types and the identity and expression modules are defined elsewhere.
