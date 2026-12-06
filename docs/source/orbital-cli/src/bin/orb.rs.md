## What this file is for
Lines: 1-9
This is the main function of the orb binary in the orbital-cli crate. The file is tiny. It chooses a global allocator, tunes the allocator, and calls orbital_cli::run, which holds the real command line logic in the library part of the crate.

A global allocator is a static marked with the global_allocator attribute, and every heap allocation in the process goes through it. Two versions are chosen at compile time by the dhat-heap feature. With the feature on, the allocator is dhat::Alloc for heap profiling. Without it, the allocator is CountingAlloc from orbital_core::alloc_meter, wrapping mimalloc, built with thread_only. The wrapper is generic over an inner allocator, which is how metering is added without changing the allocator underneath. The type CountingAlloc is defined in orbital-core, not here.

## The main function and the profiler
Lines: 10-14
main returns anyhow::Result, so any error from run becomes the process exit status with a message. With dhat-heap on, a profiler guard is created with a builder that keeps backtraces untrimmed. The guard is bound to a name that starts with an underscore, so it lives to the end of main and writes its report when dropped.

## Tuning mimalloc
Lines: 15-31
Without the feature, a block runs before the server allocates. The comment explains why: the orb held 1.6 GB idle after a load run on the box, because pages were left by ended worker threads and by partly used transparent huge pages. So these calls make mimalloc v3 return freed memory to the operating system promptly.

An unsafe block calls mi_option_set from libmimalloc_sys with four option numbers defined as local constants of type mi_option_t: allow THP set to zero, purge delay set to zero, arena purge multiplier one, and page reclaim on free one. The SAFETY comment says the call only stores an option value. Then declare_installed tells the meter that its allocator is in place, and set_release registers a closure that calls mi_collect with true, so the meter can ask the allocator to give memory back. A closure with no captures is passed as a function.

```mermaid
flowchart LR
  A[main] --> B[mimalloc options]
  B --> C[declare_installed]
  C --> D[set_release]
  D --> E[orbital_cli run]
```

## How the crate uses it
Lines: 32-33
The last line calls orbital_cli::run, the shared entry that parses arguments and dispatches commands. The orbital.rs binary does the same with the plain system allocator, so the two binaries share all logic and differ only in the allocator set up here.
