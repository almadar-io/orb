## What this file is for
Lines: 1-27
This is the gpu family of the native os answerer. As the header says, the asks go to the GpuAnswerer that the embedding host installed, which is orbital-canvas on a host with a GPU, and a host that installed none answers unsupported. The kernel therefore contains no GPU code of its own: the host plugs one in through the GpuAnswerer trait, defined in orbital_core_base, and this file only routes.

unsupported builds an OsError of kind Unsupported with the message this host has no gpu, prefixed with the op name. answerer asks the host handles for the installed answerer, which is an Arc<dyn GpuAnswerer>, a shared trait object, and turns None into the unsupported error with ok_or_else. answer is the in place path: it gets the answerer with a question mark and calls its answer method with the op and arguments. The imports also include a cfg not std prelude line for builds without std.

```mermaid
flowchart LR
A[gpu op] --> B[answerer]
B -->|none| C[unsupported]
B -->|installed| D[GpuAnswerer]
```

## Running under a completion route and how the crate uses it
Lines: 29-44
later handles a deferring gpu op under a completion route. It gets the answerer first, so a host with no GPU refuses at once, copies the arguments into a Vec and hands a move closure to Completions::run_later. The closure runs gpu.answer on a worker thread, so a device request, a queue wait or a map read holds that thread and not the dispatch lane. A map_err converts the run_later error with a helper from the net module. The os answerer in the parent module calls answer and later when it routes the gpu family, and the NativeHost with_gpu builder installs the answerer into the handles that this file reads.
