## What this file is for
Lines: 1-5
This file is the Android entry that builds a renderer from a native window. It is only compiled on Android, because the platform module gates it with cfg target_os equals android. The imports bring in Canvas, RendererError and Result from the crate root, and NonNull from the standard library.

## The unsafe entry function
Lines: 6-20
The single item is init_from_native_window, a pub unsafe fn. It takes a raw pointer to an ANativeWindow as a mutable pointer to c_void, a width and height, and a resource base URL that is ignored, which the leading underscore shows. It returns Result of Canvas.

The function is unsafe because it takes a raw pointer whose validity the compiler cannot check. The doc comment has a Safety section that states the contract: the pointer must be non-null and must stay alive as long as the returned renderer. An unsafe function pushes the proof obligation onto the caller.

```mermaid
flowchart LR
  A[window pointer] --> B[NonNull]
  B --> C[window handle]
  C --> D[wgpu surface]
  D --> E[Canvas]
```

## Building the surface
Lines: 21-48
NonNull::new returns an Option, and ok_or_else turns None into a RendererError::Surface error with a message, so a null pointer is an error value rather than undefined behaviour. The question mark operator returns that error early.

The raw window handle and display handle come from the raw-window-handle crate, converted with into. An instance is built through instance_for_surface, a closure passed in that creates a wgpu Instance restricted to the Vulkan backend. A closure is a value holding code, which lets the callee decide when to run it.

The surface is created inside an unsafe block with create_surface_unsafe and a RawHandle target. The comment above it starts with SAFETY and ties it to the caller contract. map_err converts the wgpu error into the crate's own error type with a formatted message. Finally Canvas::new_with_surface builds the renderer and configure_surface sets the size.

## How the crate uses it
Lines: 49-49
The function returns the configured Canvas. Nothing else in this file is public. The C interface in the c_api module, which is defined elsewhere, is what the Android shell calls to reach this function with its window pointer.
