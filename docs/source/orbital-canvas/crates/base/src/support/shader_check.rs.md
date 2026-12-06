## What this file is for
Lines: 1-10
This file answers whether a program's WGSL makes a valid module on every host once its prelude is added. A canvas maps its scene every frame, so answers are kept by the pair of prelude kind and WGSL, and the module is assembled only on a cache miss. The check itself is the kernel's check_wgsl_portable, defined in another crate. The cache is a static OnceLock around a Mutex around a HashMap from a u64 key to a Result.

## check_module
Lines: 11-29
check_module takes a kind name, the WGSL text and a closure called module that builds the full module text. The closure has the bound impl FnOnce of String, so it can be called at most once, and it is called only when needed. The function hashes the pair of kind and text with DefaultHasher into a u64 key, locks the cache and looks the key up. A hit returns a clone of the stored result. A miss builds the module, runs check_wgsl_portable, stores a clone of the answer and returns it. If the mutex is poisoned, unwrap_or_else with into_inner recovers it. The lock is released between the lookup and the insert, so a heavy check never runs under the lock.

```mermaid
sequenceDiagram
Caller->>check_module: kind wgsl closure
check_module->>Cache: look up key
Cache-->>check_module: hit or miss
check_module->>check_wgsl_portable: module text
check_wgsl_portable-->>check_module: Result
```

## Tests and how the crate uses it
Lines: 30-58
The test uses a Cell counter to show that the closure ran once for two calls with the same kind and text, and checks that a cube-array texture, which WebGL2 lacks, is refused. The shaders module calls check_module from check_material and check_surface, passing closures that assemble the material and surface sources.

```mermaid
flowchart LR
A[check material] --> C[check module]
B[check surface] --> C
C --> D[kernel check]
```
