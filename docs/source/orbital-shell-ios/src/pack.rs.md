## What this file is for
Lines: 1-18
This module wraps the iOS renderer pack, the set of generated renderer sources and pattern fixtures that the shell emits against. The doc comment says the pack is read from the shipped almadar-renderers-ios package beside the shell template, or else from this crate's renderers/swiftui folder. The actual lookup is done by installed, imported from orbital_core_base::renderer_packs, so this file only names the pack and the interface version.

RENDERER_INTERFACE is a pub const u64 set to 2. A const is inlined at compile time and has no address of its own. The comment says a pack generated for a different interface is refused, and that the number moves with the pattern-sync tool's own constant.

require_renderer_pack returns Result with a static reference to a RendererPack or a RendererPackError. It calls installed with the platform name ios, the interface number, and a path built from env!("CARGO_MANIFEST_DIR"), a macro that bakes in the crate's source directory when it is compiled. The static lifetime on the returned reference means the pack lives for the whole program, so it must be cached by installed, which is defined elsewhere.

```mermaid
flowchart LR
A[require_renderer_pack] --> B[installed]
C[RENDERER_INTERFACE] --> B
B --> D[RendererPack]
```

## The panicking helper
Lines: 20-27
The function pack is visible only inside the crate, marked pub(crate). It calls require_renderer_pack and uses unwrap_or_else with a closure, a small anonymous function, that panics with the error code and a note. The message says that the entry point must have called require_renderer_pack first. This is a design choice: errors are surfaced once at the entry point as a Result, and inner code may assume success and treat a failure as a programming bug.

```mermaid
sequenceDiagram
participant Code as Crate code
participant P as pack
participant R as require_renderer_pack
Code->>P: pack
P->>R: call
R-->>P: Result
P-->>Code: pack or panic
```

## How the crate uses it
Lines: 27-27
The crate root re-exports require_renderer_pack and RENDERER_INTERFACE. The shell_program calls require_renderer_pack before generating. The private pack function is meant for the backend and shell code, which are defined in other files.
