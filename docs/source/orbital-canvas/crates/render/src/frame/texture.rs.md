## What this file is for
Lines: 1-50
This module moves RGBA8 pixels between the CPU and a texture. Its doc comment says it holds one upload and one readback for every pass, so the other painters share this code instead of each writing their own copy.

The function upload_rgba creates a 2D texture of the given width and height and writes tightly packed RGBA bytes into its first mip level. The usage argument is added to COPY_DST with a bitwise or, because the queue write needs that flag. The function is pub(crate), a visibility level that exposes it to the rest of the crate and to nobody else. The attribute allow clippy too_many_arguments silences a lint, since the device, queue, label, pixels, size, format, mip count and usage all belong together.

```mermaid
flowchart LR
A[upload_rgba] --> B[create_texture]
A --> C[write_texture]
B --> D[Texture]
C --> D
```

## Awaiting a buffer mapping
Lines: 51-100
Buffer mapping on wgpu is callback based, so the file turns it into a future. MapResult is a type alias for the unit result with a BufferAsyncError. MapDone is a clone-able struct wrapping an Arc of a Mutex of MapState, and MapState holds an optional result and an optional Waker. Arc gives shared ownership between the callback and the awaiting code, and the Mutex makes the shared state safe to change.

The finish method locks the state, stores the result and wakes the waker if one is waiting. A poisoned lock is recovered with unwrap_or_else and PoisonError into_inner, so a panic elsewhere cannot wedge the readback. MapDone implements the Future trait. Its poll method takes a pinned mutable self, returns Ready when a result is stored, and otherwise saves the context's waker and returns Pending. That is the whole contract of a hand written future. The small align_up function rounds a size up to a power of two alignment with bit masks.

```mermaid
stateDiagram-v2
[*] --> Pending
Pending --> Pending : poll stores waker
Pending --> Done : finish stores result
Done --> [*] : poll returns Ready
```

## Reading a texture back
Lines: 101-186
The function copy_texture_to_rgba records a texture to buffer copy into the encoder, submits it, and returns the pixels as a tightly packed RGBA8 vector with the top row first. It takes the encoder by value, which is ownership transfer: the function finishes and submits it, so the caller cannot reuse it. Its doc comment names its users: the headless readback path, tests of the shared device renderer, and the dump-canvas-packet example.

The synchronous version calls pollster block_on on the async version, copy_texture_to_rgba_async, which exists for hosts that cannot block, such as a browser that resolves the mapping from its event loop. wgpu requires each row in the copy buffer to be padded to COPY_BYTES_PER_ROW_ALIGNMENT, so the code computes a padded row size, allocates a MAP_READ buffer, copies, submits, then calls map_async with a closure that moves a clone of MapDone and finishes it. After device poll, the future is awaited, and a failure is mapped into RendererError Surface with the question mark operator. The mapped range is copied row by row to drop the padding, then the borrowed view is dropped and the buffer unmapped.

## The test and how the crate uses it
Lines: 187-218
One test uploads a three by two image, whose odd width forces row padding, reads it back and checks the bytes are equal, with a control that different bytes differ. It returns early if no shared device exists, so machines without a GPU skip it.

Other modules in this crate call upload_rgba when they need a texture from CPU pixels, for example the vector layer cache, and use the readback functions for headless output. The device module, defined elsewhere, supplies shared_device.
