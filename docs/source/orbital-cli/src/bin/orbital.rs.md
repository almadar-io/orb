## What this file is for
Lines: 1-3
This is the second binary entry of the orbital-cli crate, named orbital. It is a few lines long. It installs a global allocator and hands control to the library function orbital_cli::run.

The static ALLOC is marked with the global_allocator attribute, so every allocation in the process goes through it. Its type is CountingAlloc, from orbital_core::alloc_meter, wrapping std::alloc::System, the platform's default allocator. It is built with thread_only, which is defined in orbital-core and not shown here. A wrapper type that is generic over an inner allocator adds counting without replacing the system allocator.

```mermaid
flowchart LR
  A[System allocator] --> B[CountingAlloc]
  B --> C[ALLOC static]
```

## The main function
Lines: 5-7
main returns anyhow::Result, so an error from run is printed and sets a failing exit status. It calls declare_installed to tell the meter that its allocator is in use, then returns the result of orbital_cli::run. The last expression has no semicolon, so its value is the function result.

Compared with the orb binary, this one has no mimalloc tuning and no profiler feature. All command line logic lives in the library, so both binaries behave the same except for how they allocate.

```mermaid
sequenceDiagram
  main->>alloc_meter: declare_installed
  main->>orbital_cli: run
  orbital_cli->>main: Result
```

## How the crate uses it
Lines: 8-8
The file is a binary target of the crate, built next to orb.rs, and nothing else in the crate imports it.
