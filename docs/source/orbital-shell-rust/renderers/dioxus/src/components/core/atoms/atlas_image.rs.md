## What this file is for
Lines: 1-29
This file renders the atlas-image pattern: an image that comes from an asset, possibly a sprite cut out of a texture atlas. AtlasImageRenderer is a unit struct with an associated constant NAME, and it implements the DioxusPatternRenderer trait, whose pattern_name returns that constant.

The render method has two bodies chosen at compile time. Two blocks carry cfg attributes with opposite conditions: one for the native feature on targets that are not wasm32, and one for everything else. Only one block exists in a given build, and the block that survives is the value of the function, since it is its last expression.

## The native path
Lines: 30-38
On native builds the work is delegated to crate::game::atlas_image, defined elsewhere, which draws the image from the props and the view. If the fill prop is true, the result is wrapped in a span that is absolutely positioned to cover its parent with inset zero. Otherwise the image element is returned as is.

## The web path
Lines: 39-93
Without the native feature the code builds an HTML element itself. It reads the asset object from props with a chain of and_then calls over Option, which short circuits as soon as one step finds nothing. The url comes from the asset, and the alt text defaults to the asset name.

Width and height come from get_number, with the size prop used as a fallback through Option::or. When fill is set, the style uses one hundred percent and absolute positioning. The style also sets object-fit, defaulting to contain, and pixelated image rendering. An empty url returns an empty rsx. An asset that has both atlas and sprite fields becomes a span, because that case is drawn as a background elsewhere, and a plain asset becomes an img tag.

```mermaid
flowchart LR
A[props] --> B{native build}
B -->|yes| C[game atlas_image]
B -->|no| D[span or img]
```

The registry, defined elsewhere, uses this renderer by its pattern name atlas-image.
