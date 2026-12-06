## What this file is for
Lines: 1-153
This file bridges Swift to orbital-canvas, the Rust rendering crate, and paints its output on a Metal surface in the iOS shell. It sits in the bridge folder of the SwiftUI renderers. The header comment names the exported C functions in orbital-canvas c_api and says a static library is linked through a modulemap.

Each declaration with the attribute silgen_name binds a Swift function name to a C symbol with no body, so calls go straight into Rust. OrbitalCanvasHandle is a typealias for an opaque pointer to a Rust Canvas. The functions follow the life of a canvas: init with a raw surface pointer and size, destroy, submit, set_scene, render, resize, set_scale, set_clock and set_epoch_clock, set_motion, wants_frames, input and take_events. Others work without a canvas: scene_size, a one-shot headless render to RGBA bytes, and free_rgba. Out parameters appear as unsafe mutable pointers, which Swift fills through the ampersand operator on a var. This is how C returns more than one value.

```mermaid
flowchart LR
A[Swift views] --> B[silgen bindings]
B --> C[orbital-canvas c_api]
C --> D[Canvas on Rust heap]
```

## SVG helpers
Lines: 121-233
More bindings cover data URLs, SVG detection, SVG size and SVG rasterization. OrbitalSvg is an enum with no cases that holds only static functions, a namespace. decodeDataURL calls the Rust decoder with out parameters, returns a tuple of data and an optional mime type, and uses defer to free both native buffers. isSvg passes an optional content type with nested closures. intrinsicSize reads the SVG's size with withUnsafeBytes, which gives temporary access to the bytes of a Data value.

image rasterizes the SVG at a pixels-per-unit scale, then builds a CGImage from a CGDataProvider over the pixel bytes with 8 bits per component and 32 bits per pixel, and wraps it in a UIImage whose scale keeps the intrinsic point size. Failures are logged with NSLog and return nil, so the optional return type carries the error path. orbital_canvas_free_string is declared after the enum, which Swift allows because top-level declarations in a file are visible throughout the module.

## Asset counter and system fonts
Lines: 235-361
Pinch zoom and view-command bindings come first. AssetGeneration is a final class that adopts ObservableObject, with a shared static instance and a published value that only its own code may set, declared with private(set). The poll method reads the Rust asset counter and publishes it only when it moved, so SwiftUI views that size from the scene re-measure when images finish loading.

SystemFontSource answers the renderer's missing scripts from the platform. supplyMissing takes a JSON list of script and sample pairs from Rust, decodes it into an array of string dictionaries and calls supply for each. supply asks Core Text for the system font that covers the sample character, builds a font file with sfnt, and registers it through orbital_canvas_add_font. The sfnt function collects all font tables from Core Text, sorts them by tag, and writes the table directory in big-endian bytes with a checksum per table, because Core Text exposes tables and not the font file. It uses the wrapping add operator for checksums, which avoids an overflow trap. The free function orbitalSceneDrawable lets a host ask whether the Rust renderer can draw a pattern with given props by calling scene_size.

## The Metal coordinator
Lines: 363-534
OrbitalGameMTKCoordinator is a final class that inherits from NSObject and adopts MTKViewDelegate. It holds the canvas handle, a pending scene string, a weak reference to the view and a notification observer. The weak reference avoids a retain cycle between view and delegate. The onSceneEvent closure is how events from taps reach the host.

touch forwards a point to orbital_canvas_input and drains the event queue on touch-up, touch-move or double-tap. installGestures adds pinch, double-tap and long-press recognizers, each calling a method marked objc so UIKit can call it by selector. attach converts the view's layer to a raw pointer with Unmanaged and calls orbital_canvas_init. It then sets the scale, the motion setting, and observes the system reduce-motion notification with a closure that captures self weakly. The comment notes that a nil handle means no Metal device.

wake and idle toggle the view's paused state, so a still scene draws no frames. setScene stores a pending scene only when it differs from the last. The delegate method draw in view sets a pending scene, sets both clocks, renders, supplies missing fonts and renders again if one was added, polls the asset counter, and idles when the renderer no longer wants frames. mtkView with drawableSizeWillChange resizes the canvas.

```mermaid
sequenceDiagram
participant V as MTKView
participant C as Coordinator
participant R as Rust canvas
V->>C: draw
C->>R: set_scene and clocks
C->>R: render
R->>C: wants_frames
C->>V: idle when static
```

## The view, the representable and the renderers
Lines: 536-696
OrbitalGameMTKView subclasses MTKView and overrides the four touch methods. forward sends the first touch to the coordinator, and when a second finger is down it cancels the one-finger gesture so a pinch can take over. Each override calls super afterwards.

OrbitalGameMTKHostView is a private struct that conforms to UIViewRepresentable, the bridge from UIKit into SwiftUI. makeCoordinator creates the coordinator once, makeUIView builds the view and attaches it, updateUIView passes new scene JSON, and the static dismantleUIView calls detach so the Rust canvas is destroyed. GameCanvas2dRenderer encodes the node's props with sorted keys, so equal props give equal strings, and hands the JSON to the host view. The comment says the Rust renderer owns child routing and the camera, and no draw child becomes a SwiftUI view. LearningCanvasRenderer wraps LearningCanvasHostView for the learning canvases.

OrbitalCanvasTarget is an enum with surface and raster cases, read through a custom EnvironmentKey with a default value. An extension of EnvironmentValues adds typed getters and setters for the target, the canvas theme, the motion and the natural-size flag, each backed by a private key struct. This is SwiftUI's way to pass values down a view tree without parameters.

## The raster view and the learning host
Lines: 698-797
OrbitalGameRasterView draws a scene once with the headless Rust function, at the view's size and the screen scale. It uses GeometryReader to learn its size and builds a CGImage from premultiplied alpha pixels. This path exists for snapshot tests, because a Metal layer is not captured by drawHierarchy.

LearningCanvasHostView is a private View that reads four environment values and observes the shared AssetGeneration. Its computed sceneJson merges the pattern, a light or dark color scheme and the canvas theme into the props before encoding. sceneSize asks Rust for the scene's own size. The body shows an optional title through TypographyRenderer, then a Group with a switch on the target that picks the Metal host or the raster view, and sets the aspect ratio, a natural size or a width cap. When the native painter refuses a scene, it logs and shows an empty view. TypographyRenderer, eventEnvelope, the theme mode and the pattern registry are defined elsewhere in the shell, and the registry calls the two renderer functions here.
