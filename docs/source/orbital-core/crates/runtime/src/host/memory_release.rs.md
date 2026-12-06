## What this file is for
Lines: 1-31
This small module returns freed heap pages to the operating system after a host has registered its program. Booting builds the program in several temporary forms, and the allocator would otherwise keep those freed pages mapped for the life of the process. It sits in the host part of the runtime crate and is called by hosts after boot.

On macOS an extern "C" block declares malloc_zone_pressure_relief from the libc crate. An extern block names a foreign function without a Rust body, and calling it needs unsafe because the compiler cannot check it. release_freed_memory first checks whether the binary declared its own release function through alloc_meter::declared_release and, if so, calls it and returns None. Otherwise cfg attributes choose the platform code at compile time: macOS calls the pressure relief with a null zone and goal zero and returns the bytes released as Some; Linux with glibc calls malloc_trim and returns None; every other target returns None. Each cfg block is a tail expression, so exactly one is compiled in as the function's value.

```mermaid
flowchart LR
A[release_freed_memory] --> B[declared release]
A --> C[macOS relief]
A --> D[Linux trim]
A --> E[no op]
```

## The serving flag
Lines: 33-44
SERVING is a static AtomicBool starting false. note_serving stores true with Ordering::Relaxed, and serving loads it. An atomic is a value many threads can read and write without a lock, and Relaxed means only the value itself is guaranteed, with no ordering against other memory. The doc comment explains the use: a process that opened a listener lives on as a server, so a host runs one time whole program work in a child process to keep that heap from staying fragmented in the server (P-049).

## Tests
Lines: 46-77
The tests allocate and drop sixty four one megabyte vectors, call release_freed_memory and expect Some on macOS and None elsewhere, using cfg on the assert statements. A control calls it twice to show it is harmless. A second test module checks that note_serving is read back by serving. Other parts of the host layer call these functions; they are defined only here.

```mermaid
stateDiagram-v2
[*] --> NotServing
NotServing --> Serving : note_serving
```
