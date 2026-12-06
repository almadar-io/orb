## What this file is for
Lines: 1-33
This file declares draw-fx-layer, a batched transient effects pass in one descriptor. The header says the descriptor and its paint clock are sent to the shared Rust projector through the installed kernel WASM module. The std-fx-particles .lolo mechanic owns time to live and removal, and the projector derives world-space art, sprites, shapes and messages. The React component renders null.

Imports are kernelEvaluator and the Asset type from @almadar/core, DrawableBase and DrawableNode types, and FxItem and FxPreset types from the shared core folder. FxDimension is a union of 2d and 3d. DrawFxLayerProps extends DrawableBase with type draw-fx-layer, items (the live effect entries, where entries in screen space are skipped because an overlay owns them), presets (a vocabulary row per effect type), art (a nested Record from type to animation state to drawables), sprites, tickMs and textColor.

```mermaid
flowchart LR
A[DrawFxLayerProps] --> B[expandFxLayer]
C[kernelEvaluator] --> B
B --> D[DrawableNode list]
```

## Expanding the layer
Lines: 35-54
Three constants give defaults: a tick of 500 milliseconds, a pale yellow text colour and a system font stack. expandFxLayer takes the node, the current epoch time, the dimension, a tile width and an optional font family. It builds a layer object by spreading the node and filling the defaults with the nullish operator.

It then serializes the layer with JSON.stringify, calls the expandFxLayer method of the kernel evaluator, parses the result with JSON.parse and asserts the type DrawableNode array with as. The semantic work is done in Rust. This file only crosses the wasm boundary with text, so the TypeScript side holds no copy of the expansion rules. The assertion is a trust boundary: the result is not checked here.

```mermaid
sequenceDiagram
Host->>expandFxLayer: node, time, dimension
expandFxLayer->>kernelEvaluator: JSON layer text
kernelEvaluator-->>expandFxLayer: JSON drawables
expandFxLayer-->>Host: DrawableNode list
```

## The stub and how it is used
Lines: 56-61
DrawFxLayer returns null and has a default export. The comment of expandFxLayer says native Canvas calls the same pure Rust projector on its paint clock, so web and native agree. The Canvas2D file, defined elsewhere in this folder, treats a draw-fx-layer with items as an animated node. The code that calls expandFxLayer sits in the paint dispatch, which is defined elsewhere.
