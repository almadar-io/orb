## What the renderer pack is
Lines: 1-18
This small module decides where the Android shell gets its renderer pack: the generated renderer sources and pattern fixtures that the emitted Compose project needs. Per the header comment, the pack is read from the shipped almadar-renderers-android package beside the shell template, and otherwise from this crate's own renderers/compose folder. The lookup itself is in orbital_core_base::renderer_packs, which this file imports.

RENDERER_INTERFACE is a pub const of type u64 set to 2. A constant is inlined at compile time and has no address of its own. The comment says a pack generated for a different interface number is refused, and that the number is bumped together with pattern-sync's own value.

require_renderer_pack is the public function. It returns Result with a reference to a RendererPack that has the static lifetime, or a RendererPackError. A static reference means the pack is kept alive for the whole program, which is what the installed function hands back. The body calls installed with the name android, the interface number, and a path built from env!("CARGO_MANIFEST_DIR"), a macro that is expanded at compile time to the crate's source folder.

```mermaid
flowchart LR
A[require_renderer_pack] --> B[installed]
B --> C[RendererPack]
B --> D[RendererPackError]
```

## The panicking accessor
Lines: 20-27
pack is visible only inside the crate, declared pub(crate). It calls require_renderer_pack and uses unwrap_or_else, which runs a closure only when the result is an error. The closure panics, building its message from the error and from the error's code method. The message says the entry point must call require_renderer_pack first.

This is a common Rust pattern: validate once at the boundary with a Result, then let inner code use an infallible accessor and treat a failure there as a programming bug.

```mermaid
sequenceDiagram
participant Entry as Entry point
participant Pack as pack
participant Req as require_renderer_pack
Entry->>Req: check first
Entry->>Pack: later call
Pack->>Req: load again
Req-->>Pack: pack or panic
```

## How the crate uses it
Lines: 27-27
The crate root re-exports require_renderer_pack and RENDERER_INTERFACE. Other modules in the crate, such as the backend, call pack to get the sources they emit. Where those calls are is not shown in this file.
