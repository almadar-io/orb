## What this file is for
Lines: 1-30

This file is the root of the effect executor. The comment says it provides environment-aware effect execution with routing logic. An effect such as persist, fetch or render-ui is run by an EffectExecutor, and which handler gets it depends on whether the kernel is a server, a client or a game. The file defines the handler traits that hosts implement and the EffectExecutor struct that holds them. The behaviour itself lives in the child modules declared at the bottom, such as run, persist and fetch.

The imports are many. They bring effect types from the base crate, the evaluator and binding context, the event bus, entity access helpers, row query helpers and tracing macros. The constant NO_ROW_KEY is an error message used when an update or delete cannot find a row key. It is a string literal built from backslash continuations, a way to keep a long message in the source readable.

## Persistence, fetch and service traits
Lines: 31-218

PersistenceHandler is a trait with the bounds Send and Sync, so a handler can be shared between threads behind an Arc. It has create, read, update, delete and list methods that return Result with a String error. It also has provided methods with default bodies. find turns an Ok Null into None, so a store that tracks absence can override it. write_where and write_batch return None by default, which says this store cannot do a conditional write, so the caller reads and then writes. suspended returns false.

FetchHandler is the query trait. Its fetch method takes the entity type, an optional id, filter, limit, offset, include list and a binding context, and returns a FetchPage. The clippy allow attribute for too_many_arguments is noted in a comment. fetch_ordered has a default body that adds ordering and the nearest search on top of fetch, sorting the rows itself unless a handler overrides it. fetch_row_set returns an error by default, since delivering rows by reference needs a handler that can express the fetch as a row query.

FetchPage is a struct of rows and a total count. ServiceCaller is a struct for who a call-service runs for, with serde attributes, and of_user builds one from the session's user value using let-else patterns, returning None for an anonymous viewer. ServiceHandler has call and cancel methods, where call takes an optional key and caller.

```mermaid
classDiagram
PersistenceHandler <|-- InMemoryPersistence
FetchHandler --> FetchPage : returns
ServiceHandler --> ServiceCaller : caller
EffectExecutor --> PersistenceHandler : holds
EffectExecutor --> FetchHandler : holds
```

## The other handler traits
Lines: 220-295

SubstrateFailure is a struct with a message and a list of structured errors. SubstrateHandler is the host for substrate operators such as program, behavior and llm operations, with a run method. Its resolved_program method has a default that refuses, for a host that reads no programs.

RenderHandler, NavigationHandler and GameEntityHandler are small client side traits: render and clear a slot, navigate and go back, spawn and despawn. navigate_back has a default that returns an error the executor reports as a noop. StreamFetchHandler takes a callback of type dyn Fn, a trait object reference, that receives each chunk.

EffectDelegate sends an effect to another environment. Its as_any method returns None by default, and a delegate can override it to give back itself as a dyn Any. That is the escape hatch for recovering the concrete type after it has been stored as a trait object, with a downcast.

Every handler trait is an interface the executor depends on and a host implements. This is how the kernel stays free of any one host's I/O.

## EffectExecutor and its fields
Lines: 298-368

EffectExecutor holds the runtime environment and a set of optional handlers, each in an Option of an Arc of a dyn trait. Option means a handler may be absent, for example a server has no render handler. Arc lets one handler be shared by several executors. The struct also holds a delegate, schema derived entity policies behind an Arc of an RwLock of an Arc of a table, trait modes, a set of host stream keys under a mutex, and an atomic flag for a guest session.

TraitModes is a type alias for a boxed function trait: a Fn from a name to an optional DispatchMode that is Send and Sync. A Default impl builds a server executor. A manual Debug impl uses debug_struct to print the environment and whether each main handler is present, and skips the others, since trait objects are not Debug.

## Child modules and re-exports
Lines: 370-385

The file ends by declaring private child modules: in_memory, builder, run, bindings, persist, persist_batch, fetch and persist_types. Each adds methods to EffectExecutor in its own impl block, so the one struct is spread over several files. The file then uses names from in_memory and persist_types and re-exports InMemoryPersistence publicly. persist items ProgramStepScope and SeedWriteScope and the helper page_ordered_rows are re-exported with pub(crate), visible only inside this crate.

A test module is added under cfg test. The rest of the crate reaches all of this through the effects module root, which re-exports the traits and EffectExecutor from here.
