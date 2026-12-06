## What this file is for
Lines: 1-22
This file formalizes the public surfaces of an Almadar service: the call-service contract, the event contract, the store contract and the lazy service lifecycle. It sits in the core package of the TypeScript shell. It imports types only, from the expression, service and entity type modules and from the generated kernel wire file, so it adds no runtime dependencies.

## Action names
Lines: 24-140
PersistActionName is a string literal union of create, update, delete, list and query. ServiceActionName extends it with a long list of action names grouped by comment into data, LLM, messaging, auth, git, build, queue, storage, search, agent, telemetry, events, preferences, media, payments and lifecycle. A union of string literals gives autocompletion and compile-time checking of an action name without an enum object at runtime. The header says the list is kept in sync with a services registry JSON file, defined elsewhere.

## The call-service and event contracts
Lines: 142-278
ServiceAction is an interface with params typed ServiceParams and a JSON-serializable result of type EventPayloadValue. ServiceContract is generic over an Actions record whose values are ServiceAction. Its single method execute is itself generic: the action type A must be a key of Actions and a string, and the params and the returned Promise are looked up by indexed access, Actions[A]. The signature therefore ties the argument type and the result type to the action name.

ServiceEvents is generic over an event map bounded by Record of string to EventPayload. It has emit and on, with the payload typed per event. on returns a function that unsubscribes. createTypedEventBus wraps an untyped bus with these signatures. At runtime it just forwards calls, and the only cast narrows the handler. Two stacked doc comments appear above the function, the first being the longer example.

```mermaid
classDiagram
ServiceContract --> ServiceAction : Actions
ServiceEvents <|-- TypedBus
TypedBus --> RawBus : wraps
```

## The store contract
Lines: 280-392
StoreFilterOp is a union of eleven operators. StoreFilter is generic over a row type T, and its field is keyof T and string. RowPageRequest and RowPage describe a 1-indexed page with filters, search, sort and a total. RowQueryPage aliases RowPage of EntityRow. RowCommit pairs an expected row or null with a write.

PersistenceAdapter is the contract the runtime's effect handlers and every database backend speak. Create, update, delete, getById and list are required. Everything after countRows is optional, marked with a question mark: query, listPage, queryPage, queryCapabilities, queryIds, writeWhere, writeBatch, writeCapabilities, commitRows and bindCollection. The comments say an absent optional method means the host cannot push that work down, so the caller falls back to listing and filtering.

StoreContract is generic over T bounded by an object with a string id. It uses the utility types Omit to drop the id on create and Partial for updates.

## Lazy singletons and re-exports
Lines: 394-450
LazyService is an interface with get and reset. createLazyService takes a factory and keeps an instance variable that starts as null. get calls the factory on first use and returns the cached value, and reset clears it for test isolation. The variable lives in the closure of the returned object.

The last line re-exports the row-query, write and capability types from the generated kernel wire file with export type, so there is one copy of those types.

```mermaid
flowchart LR
A[createLazyService] --> B[LazyService]
B -->|first get| C[factory]
B -->|reset| D[instance null]
```

## How the crate uses it
Lines: 450-450
The row-query module imports the wire types from here. Database backends implement PersistenceAdapter, and services implement ServiceContract. Their implementations are defined elsewhere.
