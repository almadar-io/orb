## What this crate is for
Lines: 1-3

This is the root file of the orbital-router crate. Its doc comment says it is the host side of cross-instance delivery, and points to the sandbox document, Contracts 1 and 4, and the execution rules EXEC-QUEUE-8 and 9. The split of work is stated plainly: the kernel decides what an emit is and judges inbound envelopes, while this crate does the registry, the routing, the mailboxes and the detection of instances that go down. Transport stays behind the Instance trait.

## Modules
Lines: 4-7

Two private modules are declared with mod: instance and router. They have no pub in front of them, so nobody outside the crate can write orbital_router::router::Router. The only way in is through the re-exports below, which gives the crate one flat public surface while it keeps its file layout free to change.

```mermaid
flowchart LR
A[lib.rs] --> B[instance module]
A --> C[router module]
B --> D[Instance]
C --> E[Router]
```

## Public surface
Lines: 8-12

Two pub use lines lift the public items to the crate root. From instance come the Instance trait and its in-process implementation KernelInstance. From router come DownReason, DownRecord, Lost, Router, RouterConfig and RouterError, the constant DEFAULT_MAILBOX_CAPACITY, and the two built-in names INSTANCE_DOWN and ROUTER_INSTANCE. Re-exporting with pub use is how a Rust crate chooses its public API separately from its module tree.

Other crates, such as a host that runs several kernels, depend on orbital-router and use these names directly. The definitions themselves are in instance.rs and router.rs.
