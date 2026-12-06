## What this file is for
Lines: 1-6
This is the root of the orbital-canvas crate. The crate is a shared wgpu based game renderer for Orbital shells: one GPU renderer that runs on Rust desktop, Android and iOS through a small C interface. The runtime sends a JSON GameRenderPacket, which is a display list, and this crate turns it into draw calls.

The file holds almost no logic of its own. It is a facade: it re-exports items from sibling crates so that a shell depends on one crate name and sees one flat set of modules. The doc comments at the top use the double slash bang form, which documents the enclosing module, here the whole crate.

## Re-exports from the lower crates
Lines: 7-19
The pub use statements re-export modules and items from orbital_canvas_base, orbital_canvas_paint and orbital_canvas_render. A pub use makes a name from another crate part of this crate's public path, so a caller writes orbital_canvas::packet instead of naming the crate that really defines it. From base come the portable texture side limit and a list of modules such as animate, color, contrast, packet, projector, scene_doc, shaders, spring and transform. From paint come asset, atlas, svg and vector, and from render come backdrop, device, gpu, particles, renderer, sdf, texture and the RendererError and Result types.

One re-export is gated by cfg feature system-fonts: the system_fonts module from paint is only exposed when that Cargo feature is on. A cfg attribute removes the item from compilation when its condition is false.

```mermaid
flowchart LR
  A[orbital_canvas_base] --> D[orbital_canvas]
  B[orbital_canvas_paint] --> D
  C[orbital_canvas_render] --> D
```

## Own modules and platform gates
Lines: 21-35
The crate declares its own modules: c_api and mappers and platform and scene3d are public, and host is private with mod host. Private means other crates cannot name the module, but the items re-exported below it are still public. The web2d and web3d modules compile only when cfg target_arch equals wasm32, so they exist only in browser builds.

The next lines re-export device items. shared_device is exported only when the target is not wasm32, using a not predicate in cfg, while register_device and shared_device_async exist everywhere because a browser must create its device asynchronously. GpuHost and SharedDeviceRenderer are also re-exported by name.

```mermaid
flowchart LR
  A[lib.rs] --> B[c_api]
  A --> C[platform]
  A --> D[web2d]
  A --> E[web3d]
  A --> F[host private]
```

## How the rest of the crate uses it
Lines: 37-39
The last statement re-exports from the private host module: AccessAction, Canvas, ContrastFinding, ContrastProbe, InputEvent, KeyMods, SceneHost and TAP_SLOP. These are the types the platform glue and web wrappers use. For example, the android and ios modules return a Canvas, and web2d wraps a SceneHost. Inside the crate, files refer to these through crate:: paths such as crate::Canvas and crate::SceneHost, which is why this file is the single place that decides the crate's public surface.
