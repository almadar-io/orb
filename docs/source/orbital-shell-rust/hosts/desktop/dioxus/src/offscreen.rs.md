## What this file is for
Lines: 1-42
This module holds the parts of painting a Dioxus document that need no window: the head sink that turns document::Style into stylesheets, the embedded fonts, and a one shot offscreen render to PNG on native targets.

HeadOp is a struct for one head element: a name, attribute pairs and optional contents. HeadSink holds an Rc of RefCell of VecDeque of HeadOp. Rc is a single thread reference counted pointer, RefCell lets the queue be changed through a shared reference, and VecDeque is a queue with cheap pushes at the back and pops from the front. HeadSink implements the dioxus_document::Document trait. Its eval hands the script to a NoOpDocument, and create_head_element copies the borrowed name and attributes into owned strings and pushes the op. The host applies the queue on the next frame.

```mermaid
flowchart LR
A[document Style] --> B[HeadSink]
B --> C[HeadOp queue]
C --> D[document create_head_element]
```

## Embedded fonts
Lines: 44-79
INTER_TTF and ROBOTO_MONO_TTF are const byte slices made with include_bytes!, which embeds file bytes at compile time. embedded_font_context builds a Parley FontContext, registers both fonts, and maps the CSS generic families to them: sans serif, system ui, ui sans serif and ui rounded to Inter, and monospace and ui monospace to Roboto Mono. The result is cached per thread in a thread_local OnceCell, because rebuilding means registering fonts and shaping text from cold. Each call returns a clone of the cached context.

## Capture entry points
Lines: 81-127
All of these are behind cfg not wasm32. capture_png renders with a CPU rasterizer and writes the result to a path. touch_pan_axes_at renders once, hit tests a point and returns which axes a touch there may pan, as an Option of a pair of booleans. capture_gpu_png and capture_gpu_png_scaled use the GPU renderer with a scale factor. All three delegate to the generic function settle_with, passing a closure that finishes the work.

OffscreenPaintRegistry is a private trait that extends anyrender::ImageRenderer, so the supertrait is part of its bound. It has one method, and it is implemented for both the GPU and the CPU renderers, the CPU one returning a default registry.

```mermaid
classDiagram
ImageRenderer <|-- OffscreenPaintRegistry
OffscreenPaintRegistry <|-- VelloImageRenderer
OffscreenPaintRegistry <|-- VelloCpuImageRenderer
```

## Network provider for the capture
Lines: 129-163
CaptureNet holds two Arc values: a Mutex of a Vec of loaded resources and an atomic counter of fetches still running. It implements the blitz_traits NetProvider trait. Its fetch method ignores anything that is not http or https, increments the counter, and builds a callback closure that pushes a resource to the shared list or logs a warning. dioxus_native::http::spawn_fetch runs the request on a worker thread, and a completion closure decrements the counter. Arc and Mutex let several threads share and modify the list safely.

## Settling and painting
Lines: 165-298
settle_with is generic over a renderer R with the OffscreenPaintRegistry bound, a result type T, and a finish closure of type impl FnOnce, a closure that can be called once. It makes its own tokio runtime when none is running, and enters it with a guard that lives to the end of the function.

It creates the renderer, the virtual DOM, and a DioxusDocument with a viewport, the embedded fonts and the CaptureNet. After the initial build it loops: it applies queued head ops, loads arrived resources, polls the document, and stops after the deadline of 15 seconds, or after eight quiet rounds with no fetch in flight. It then resolves styles at time zero and at 1.5 seconds, so animations appear in their settled state, as the web capture does, and renders into a white buffer. A second loop waits for canvases to report their size and measured text, repainting until 25 quiet frames pass. Last, it composites the transparent pixels onto white and calls finish with the document and the buffer.

```mermaid
sequenceDiagram
participant S as settle_with
participant D as DioxusDocument
participant R as renderer
S->>D: initial_build
S->>D: apply head ops and resources
S->>R: render
R-->>S: pixel buffer
```

## Writing PNG and how the crate uses it
Lines: 300-311
write_png creates the parent folders, opens the file, builds a png::Encoder for 8 bit RGBA, and writes the header and image data, turning each error into a String with map_err. The question mark operator returns early on each failure. The native window code uses embedded_font_context, and the capture functions serve verification and screenshots. HeadSink is used by any host that needs a headless document.
