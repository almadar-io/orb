## What this file is for
Lines: 1-18
This file defines the one EffectDelegate that every client-role kernel is configured with. When the effect executor runs in the client environment, it routes server-only effects, persist, fetch and call-service, to the configured delegate instead of running them. The delegate is ServerLegCollector, which just accumulates what it is handed. Another file, dispatch_mode.rs, decides which dispatches get a server leg, and the kernel drains the collector right after one dispatch.

The imports include a Mutex from the base crate's sync module, collections, and a ThreadId alias. The cfg line at the top imports the std prelude only when the std feature is off.

## The collector and its guard
Lines: 20-69
ServerLegCollector is a struct with three mutex-guarded fields: the collected effects, a map from thread to a stack of running trait names, and a set of source traits. It derives Debug and Default. Keeping the running trait per thread matters because one kernel may be dispatched from several threads.

AttributionGuard is a guard type with a lifetime: it borrows the collector. Implementing Drop on it pops the thread's stack when the guard goes out of scope, even if the code between panics or returns early. This is RAII, a value whose destructor does cleanup.

attribute is generic over the return type R and takes a closure of kind FnOnce. It pushes the trait name, creates the guard, and then runs the closure, so every effect delegated inside is attributed to that trait.

```mermaid
sequenceDiagram
participant K as Kernel
participant C as Collector
participant G as Guard
K->>C: attribute trait
C->>G: create guard
K->>C: delegate effect
G->>C: drop pops stack
```

## Draining and the delegate impl
Lines: 71-112
delegate_as collects an effect as a trait's own server work, outside its effect run, for emits that only a server-only orbital hears. drain takes everything since the last drain, and drain_attributed also returns the traits. std::mem::take swaps in an empty value and returns the old one, so draining leaves the collector empty.

The EffectDelegate trait is implemented with delegate and as_any. delegate ignores non-server targets, pushes the effect for server targets, and adds the top of the current thread's stack as the source. as_any returns the collector as a dyn Any so a caller holding the trait object can downcast back.

## Tests
Lines: 114-181
Four tests build a Persist effect. They check that two delegated effects drain together and a second drain is empty, that client targets are ignored, that effects are attributed to the running trait Persistor and not to Composer, and that downcast_ref on the as_any result gets back the concrete type. The kernel's dispatch_with_server_leg drains this collector after each dispatch.
