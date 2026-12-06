## What this file is for
Lines: 1-34
This is the module root for resumable dispatch. Its doc comment explains the idea: the kernel never performs I/O. Reads, writes, service calls and substrate operators go through an IoPort. A blocking host lets the port pass straight through. An async host starts a dispatch, gets a Progress::Await at the first I/O without an answer, and resumes with answers later. The step that asked is replayed from its prior state with the answers in hand, so each request is asked once.

The file starts with a cfg attribute that imports the std prelude only when the std feature is off, and a long list of use declarations. A use declaration brings names into scope. The glob imports in child modules take these names through use super::*. DispatchOutcomes is a public type alias: a vector of pairs of a string and a ProcessEventResult.

## Child modules and re-exports
Lines: 36-65
The mod lines declare the children: asks, continuation, ledger, io_port, io_port_rows, io_port_calls, hosts and answer. Private modules keep their contents internal, and the pub use and pub(crate) use lines choose what escapes. pub use makes an item part of the public API of the crate, pub(crate) limits it to the crate.

Public exports include IoRequest, IoAnswer, Progress, PortHost and the drive functions. Crate-only exports include IoPort, Exchange, StepEnd and StoreAsk. This is how Rust modules hide the machinery while presenting a small surface.

```mermaid
flowchart LR
A[mod resumable] --> B[asks]
A --> C[io_port]
A --> D[ledger]
A --> E[answer]
A --> F[continuation]
A --> G[3 more modules]
```

## Test modules
Lines: 67-77
Four modules are compiled only under cfg(test): replay_tests, read_cache_tests, store_ask_tests and runtime_row_tests. The attribute cfg(test) removes them from normal builds. Each lives in its own file next to this one.

The rest of the kernel imports from this module to start and resume dispatches; the code behind the names is in the child files.
