## What this file is for
Lines: 1-3
This is the root of the native host crate. The doc comment calls it the one native program host: a program booted on the kernel with the native ports it asks for. The same host serves orb run, cli programs, orb mcp with a program, the Node and Python add-ons and the generated Rust app. The file itself holds no logic, it only arranges modules and exports.

## Modules and path attributes
Lines: 4-14
Some modules are declared normally with mod, such as boot, background and store. Others use the path attribute, which tells the compiler to read the module from a file outside the usual place. The module cdp is read from the browser host crate's lib.rs, so the Chrome DevTools client is compiled into this crate without being a separate dependency. The modules run, error and runtime are read from the runtime folder's files. Using path lets several crates share one source file. Only run and cdp, boot, background and store are declared pub, so error and runtime stay private and are re-exported selectively.

```mermaid
flowchart LR
A[lib.rs] --> B[boot]
A --> C[cdp]
A --> D[run]
A --> E[runtime]
A --> F[3 more modules]
```

## Re-exports
Lines: 16-20
pub use lifts HostError from the private error module and a list of types from the private runtime module: Host, HostConfig, SubstratePort, OriginGuard, and the trace and summary types such as TraceEntry, TraceAsk and RuntimeStats. Other crates import these names from the crate root, while the file layout stays internal. The definitions are in the runtime files and are not in this file. The background module uses Host through super.
