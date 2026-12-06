## What this file is for
Lines: 1-38

This test module checks that a kernel shares, and does not copy, the program it holds. The registered schema, trait definitions and entity definitions are held behind Arc, a reference-counted pointer, and the tests use Arc::ptr_eq, which compares pointer identity and not contents, to prove two holders point at the very same allocation.

kernel_with_program builds a RuntimeKernel for the Server environment over an InMemoryEntityCache, parses a small Notes schema with one Note entity and one NoteView trait, registers it and returns the kernel. fork_of calls fork_session on the kernel with a fresh cache and default config and expects a new kernel back.

```mermaid
flowchart LR
A[kernel_with_program] --> B[fork_of]
B --> C[ptr_eq checks]
```

## Fork sharing
Lines: 40-76

a_fork_shares_the_registered_program takes both kernels' schema tables through registry.schemas.read(), a read lock guard, and asserts ptr_eq on the Notes entry. The trait test compares the template registry's trait definition with the one the fork's state manager returns from shared_trait. The first control registers a renamed clone on the fork and checks the template does not see it, so a fork shares what it was given yet registers privately.

## One definition per kernel
Lines: 78-135

The next tests say registration holds one definition and not a copy per table: the registry and the state manager return the same Arc, registered_schema returns the kernel's own held Arc, an unregistered name gives None, and an inline trait body in the schema is the same allocation as the registry's and the state manager's. Entity definitions are shared by a fork too.

Two controls build two separate kernels from the same program and assert ptr_eq is false, so sharing is a property of forks and not an accidental global.

```mermaid
flowchart LR
A[Schema] --> B[Registry]
B --> C[State manager]
B --> D[Fork]
```

## How the crate uses it
Lines: 135-135

The file is compiled only for tests. It guards the memory design of the kernel: many forked sessions of one served program share a single program in memory, which is defined in the kernel registry and fork_session elsewhere.
