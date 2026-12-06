## What this file is for
Lines: 1-27

This file builds an EffectExecutor: its environment, its delegate and its handlers. It is a child module of the executor, so it starts with a use of everything from the parent, and it adds an impl block to the struct that the parent declares.

The new constructor takes a RuntimeEnvironment and returns a struct with every optional handler set to None. The two fields host_streams and asks_viewer start with Arc::default, which builds the default value of the pointed-to type, an empty set under a mutex and a false atomic flag, and wraps it in an Arc. A new executor therefore does nothing until handlers are attached.

## The builder methods
Lines: 28-132

Most methods in this file follow the builder pattern. Each takes self by value, assigns one field, and returns self. Because the method owns self, it can be chained, as in a call to new followed by with_persistence and with_fetch_handler. Each handler comes in as an Arc of a dyn trait, so the same handler can be shared by more than one executor, and the field stores it in Some.

The handlers wired this way are the event bus, persistence, the fetch handler, the stream fetch handler, the substrate handler, the service handler, the call canceller, the render handler, the navigation handler, the game handler and the delegate. with_entity_policies takes a shared table of access directives, an Arc of an RwLock of an Arc, so the executor and the kernel's fetch handler check the same declared directives on the read side and the write side. with_trait_modes sets the function that reads a trait's dispatch mode, which places a trace subscription according to a rule named in the comment.

server and client are convenience constructors that call new with a fixed environment. set_asks_viewer is different: it takes a shared reference and stores a bool in an atomic with SeqCst ordering, so it can be changed after the executor is shared, without a mutable borrow. Atomics give safe mutation across threads with no lock.

environment returns a copy of the environment value, and delegate returns an optional reference into the stored delegate with as_ref. The comment explains the reason: the kernel downcasts that delegate to a collector type, through the as_any method defined in the parent file.

```mermaid
flowchart LR
A[new] --> B[with_persistence]
B --> C[with_fetch_handler]
C --> D[with_delegate]
D --> E[EffectExecutor]
```

## How the crate uses it
Lines: 133-133

The kernel and the hosts create executors through these methods. A server kernel calls server and adds persistence, a fetch handler and a service handler, while a client kernel calls client and adds render and navigation handlers. The run module in the same directory then uses the fields that these methods set. The handler traits themselves are defined in the parent file.
