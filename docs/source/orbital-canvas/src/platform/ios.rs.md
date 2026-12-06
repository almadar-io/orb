## What this file is for
Lines: 1-8
This file is the iOS counterpart of the Android entry. It builds a renderer from a CAMetalLayer pointer through wgpu's Metal backend. The doc comment says it compiles only when target_os is ios, which the platform module enforces, and that the Metal backend is always present there, so the CoreAnimationLayer surface target is always available.

## The unsafe entry function
Lines: 9-28
The only item is init_from_metal_layer, an unsafe function taking a raw layer pointer, a width, a height and an unused resource base URL. Its Safety doc requires a non-null layer that outlives the returned renderer. Unlike the Android version, it checks the pointer with is_null and returns early with a RendererError::Surface error, because the layer pointer is passed straight on and is not wrapped in NonNull.

```mermaid
flowchart LR
  A[layer pointer] --> B[null check]
  B --> C[Metal instance]
  C --> D[wgpu surface]
  D --> E[Canvas]
```

## Building the surface
Lines: 29-48
The instance is created inside the closure passed to instance_for_surface, with the backends field set to Metal. Then an unsafe block calls create_surface_unsafe with SurfaceTargetUnsafe::CoreAnimationLayer(layer). The SAFETY comment points back to the caller contract. map_err wraps any error in the crate's error type.

Canvas::new_with_surface takes the instance and the surface and gives back a Canvas, and configure_surface applies the size. The mut binding is needed because configuring changes the renderer.

## How the crate uses it
Lines: 49-49
The function ends by returning the configured renderer. The Swift or Objective-C shell reaches it through the C interface defined in the c_api module of this crate, which is not shown in this file.
