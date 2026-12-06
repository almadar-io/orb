## What this file is for
Lines: 1-4

This file defines how the router sees one deployment unit. In the orbital-router crate, a Router queues and delivers envelopes between instances, and it needs a small abstraction for what an instance is. That abstraction lives here, so the router never has to know whether an instance runs in the same process or across a socket.

The imports are Envelope and EnvelopeVerdict from orbital_core_base::envelope, the RuntimeKernel from orbital_core_runtime::kernel, and the standard Arc, the shared pointer with atomic reference counting. Envelope and EnvelopeVerdict are defined in another crate, so this file only uses them.

## The Instance trait
Lines: 5-9

Instance is a public trait with two methods. name returns a string slice that borrows from the instance, and dispatch_envelope takes an Envelope by value and returns an EnvelopeVerdict, the judgment that the receiving side makes about an inbound envelope. The doc comment says that a socket or vsock transport implements the same trait, so this trait is the seam where transport stays hidden.

The trait is declared with the supertraits Send and Sync. A supertrait bound says that every type implementing Instance must also implement those traits. Send means a value may move to another thread, and Sync means a shared reference may be used from several threads at once. The router stores instances as Arc of dyn Instance and uses them from several threads, so the compiler needs this promise.

```mermaid
classDiagram
class Instance
class KernelInstance
class RuntimeKernel
Instance <|-- KernelInstance
KernelInstance --> RuntimeKernel : kernel
```

## The in-process KernelInstance
Lines: 10-34

KernelInstance is a struct with a name String and a kernel field of type Arc of RuntimeKernel. It is the in-process implementation: an instance is just a kernel that lives in the same program. Holding the kernel in an Arc lets several owners share it without copying it.

The constructor new takes impl Into<String> for the name, so callers can pass a string slice or an owned String, and converts it with into. The kernel is passed already wrapped in an Arc, so the caller decides who else keeps a handle.

The impl of Instance for KernelInstance is short. name returns a reference to the stored string, with the borrow tied to self by the lifetime rules that Rust fills in automatically. dispatch_envelope forwards the envelope to the kernel's own method of the same name and returns its verdict. The kernel decides what an emit is and judges inbound envelopes, and this wrapper adds nothing to that. The rest of the crate uses it through lib.rs, which re-exports both Instance and KernelInstance, and router.rs stores Arc of dyn Instance in its slots and calls dispatch_envelope when it pumps mailboxes.
