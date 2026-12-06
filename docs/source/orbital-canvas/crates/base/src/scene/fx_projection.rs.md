## What this file is for
Lines: 1-94
This file turns a world effects layer into drawable descriptions. The header says it is pure presentation projection shared by native hosts and the web WASM host. A layer is a JSON descriptor of a draw-fx-layer with a list of items such as hits and sparks, each with a time to live. At a given clock instant the code works out how far along each item is and emits the JSON shapes, sprites or text that draw it. The comment near the end says another component, std-fx-particles, still owns the ttl decay and removal, so this file only derives pixels.

The imports are serde_json's json macro, Map and Value, and the TAU constant for f64. FxError is an enum deriving Debug, Clone, PartialEq, Eq and thiserror::Error. Each variant has an error message with named placeholders. MissingId, Item, Layer, Position, UnknownShape and Dimension cover every way the descriptor can be wrong. Fields like field and expected are &'static str, string slices that live for the whole program, which suits literals.

The private struct Pos holds x, y and an optional z. Its value method builds a JSON object with the json! macro and adds z only when present, and offset returns the value moved by dx and dy. Small helpers number and text read a key from a Value and return an Option. The text helper has a lifetime parameter, named a, tying the returned slice to the borrowed value, since the string lives inside the JSON. The helpers item_number, item_text, layer_number and layer_text convert a missing field into the right FxError with ok_or_else, which builds the error lazily, or ok_or when the error is cheap.

```mermaid
classDiagram
FxError <|-- MissingId
FxError <|-- Item
FxError <|-- Layer
FxError <|-- Position
FxError <|-- UnknownShape
FxError <|-- Dimension
```

## Presets, lifecycle and hashing
Lines: 96-164
The function resolve_view merges an item with a preset row whose type matches. It finds the row with find and compares optional strings directly, and uses let else to return a clone of the item when there is no preset or the item is not an object. Keys such as size and color are filled from the preset only if the item has no value or null, using is_none_or, while shape, count, glow, gravity and color2 always come from the preset. This is the rule the tests call preset under item: the item wins for the first set, the preset for the second.

The private function lifecycle reads ttl and maxTtl and works out the life in milliseconds from the tick length, the age, the progress from zero to one and the fade, which is the remainder. If the item has a bornAt time and an epoch clock is running, age comes from the clock, otherwise from the remaining ttl. It returns a tuple of four f64 inside a Result. The public lifecycle_view wraps this in a JSON object.

The function fx_hash01 gives a deterministic number from zero to one for a seed string and salt, so random-looking effects are the same on every host. It runs FNV-1a over the UTF-16 code units of the string, which matches JavaScript, then mixes the bits. It uses wrapping_mul, which wraps on overflow instead of panicking in debug builds, and shifts and xors.

## Position and shape building
Lines: 166-314
The function position computes where an item is. It rejects dimensions other than 2d and 3d, reads the gravity and velocity numbers, adds velocity times age to the base position, and applies a fall of half gravity times age squared, to y in 2d and to z in 3d. The closure bad builds the Position error and is passed to ok_or_else several times. Then it checks the result is finite. The bool then method creates the optional z value only when needed.

ease_out is a quadratic easing. The helpers shadow and shape_node add a glow as a shadow object. The function procedural builds the vector shapes for a preset shape name with a match on strings. A ring is one ellipse outline whose radius grows with eased progress. A puff makes several filled circles scattered by the hash. A streak makes elongated ellipses rotated around the centre. A spark makes small circles flying outwards. Each uses flat_map over a range of indices, where the closure returns a Vec so the results are concatenated, and each builds a Map by inserting JSON values. An unknown shape returns UnknownShape.

```mermaid
flowchart LR
A[view] --> B[lifecycle]
A --> C[position]
B --> D[procedural]
C --> D
D --> E[JSON shapes]
```

## Layer expansion
Lines: 316-416
The three consts give default tick length, text colour and font family. The function with_host_defaults clones a layer map and fills tickMs and textColor when absent or null, and always sets fontFamily, so the host can enforce its own font.

The function expand_layer is the entry point. It reads items, tickMs and optional presets, then loops over the items with enumerate. For each item it requires an id and a type, resolves the preset view, skips screen space items and expired ones, and computes the position. Then it picks one of three renderings: an art group from the layer art table, a sprite using the sprites table, or the procedural shapes. If the view has a non-empty message it adds a text node whose pixel size comes from the item size times the tile width, with a minimum of ten, and a small upward drift. The question mark operator returns the first error out of the whole function.

```mermaid
sequenceDiagram
Host->>expand_layer: layer and epoch clock
expand_layer->>lifecycle: view tick
expand_layer->>procedural: view pos fade
expand_layer->>Host: Vec of JSON nodes
```

## Tests and how the crate uses it
Lines: 418-545
The tests build a sample layer with the json! macro. They check the host defaults, that expand_layer uses the preset under the item and the birth clock, giving a ring with the item colour, position moved by velocity, opacity at three quarters and a bold sixteen pixel message. They check that screen items and expired items are skipped, that missing position, shape, tickMs and fontFamily give the right errors, using assert_eq on whole Result values thanks to PartialEq, and that a hash of the empty seed gives a fixed number, which pins the contract with the web implementation.

The crate root declares this as the fx_projection module in the scene group. The file does not show the hosts that call expand_layer, but the header says native hosts and the web WASM host share it.
