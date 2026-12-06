## What this file is for
Lines: 1-10
This is the root of the Dioxus renderer crate, a paint backend for Orbital. The doc comment says it is separate from the egui client crate and reuses its shared parts, the client core event circuit and the recurse child resolver, by depending on orbital-client without default features, so egui and wgpu do not compile here. The result is one circuit and one child resolver with two paint backends, one immediate mode and one retained virtual DOM.

## Module declarations
Lines: 11-74
The file is mostly mod declarations that pick which source files are part of the crate. Many are gated with cfg attributes, which compile an item only when a condition holds: the native feature, the target architecture being or not being wasm32, or the target OS being android or ios. This is how one crate serves desktop, web and mobile.

Some modules are loaded from other folders with the path attribute, such as shell from the runtime folder, and offscreen, native, catalog and sign_in from the desktop host folder, and wasm from the web host. The components module carries an allow attribute for dead code and unused imports, scoped to the generated renderers so the hand written code keeps its warnings. ios_host_patches is compiled only for tests, and a static Mutex named EVENT_CONVERTER_TEST_LOCK, also test only, serializes tests that share global state. The game module exists only for native non wasm targets because the GPU substrate has no wasm build. The visibility module is native only.

```mermaid
flowchart LR
A[lib.rs] --> B[components]
A --> C[registry]
A --> D[renderer]
A --> E[game]
A --> F[8 more modules]
```

## Re-exports
Lines: 76-83
The pub use lines make shared items reachable from one path: client_core, helpers and recurse from orbital_core::client, the RenderContext and SlotContent types, the renderer trait with DioxusView and EventSink, and the registry. The comment says this keeps the seam easy to search for.

Generated renderers and the app module reach the shared substrate through these paths, and other crates use the trait and the registry from the crate root.

```mermaid
flowchart LR
A[orbital_core client] --> B[lib.rs re-exports]
B --> C[renderers]
B --> D[app]
```
