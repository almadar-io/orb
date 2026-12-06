## What this file is for
Lines: 1-52

This file defines KernelConfig, the plain struct that configures a RuntimeKernel at construction. It lives in the kernel module of the runtime crate, and the kernel's new function takes one.

The top has a cfg guard that imports the std prelude when the std feature is off, which is how the crate supports building without std. The struct derives Clone, which works because its handler fields are Arc pointers, cheap to clone. Fields cover the environment, collection and history limits, an optional delegate for cross-environment effects, optional service and substrate handlers, a clock, a deployment unit, and a flag that keeps runtime-entity rows in the kernel's memory. Optional fields use Option, so None means a plain default behavior, such as no delegate for a server kernel.

The type alias DispatchClock names Arc of a dyn Fn returning f64 with Send and Sync bounds. A trait object with those bounds can be shared between threads, and the alias keeps the field readable.

```mermaid
classDiagram
KernelConfig --> RuntimeEnvironment : environment
KernelConfig --> EffectDelegate : delegate
KernelConfig --> ServiceHandler : service handler
KernelConfig --> SubstrateHandler : substrate handler
KernelConfig --> DispatchClock : clock
```

## Debug and Default
Lines: 54-102

Debug is written by hand because a trait object such as Arc of dyn EffectDelegate is not Debug, so derive would not compile. The fmt method uses Formatter::debug_struct and field calls, and for the handler fields it prints only whether they are present with is_some.

Default sets a Server environment, 10000 entities per collection, history on with 1000 entries, and None for all handlers. for_environment uses struct update syntax with the double-dot default to change only the environment.

## How the crate uses it
Lines: 103-103

RuntimeKernel::new takes a KernelConfig and wires the delegate and handlers into its effect executor. The tests in client_dispatch_tests.rs build configs with the Client environment and a ServerLegCollector delegate. The types EffectDelegate, ServiceHandler and SubstrateHandler are defined elsewhere in the effects module.
