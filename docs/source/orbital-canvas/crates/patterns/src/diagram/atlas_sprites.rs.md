## What this file is for
Lines: 1-18

This file implements two diagram patterns, atlas-image and atlas-panel, which are ports of a TypeScript component named AtlasImage. Both draw sprites cut out of a packed sheet, where a JSON atlas names the sub-rectangle of each sprite. The image draws that rectangle fitted into its box. The panel draws it as a nine-slice frame or as a repeated tile. Until the sheet and atlas have loaded, the scene reserves its box and draws nothing, which matches the web behavior.

It lives in the diagram module of the patterns crate. It imports the Pen drawing helper and frame function from the sibling draw module, the helpers props_f32 and props_str from the parent module, theme_for from the learning canvas code, MappedScene, the DrawCommand and Rect types from the base crate, CanvasSceneError from the map crate, and the asset and atlas modules from the paint crate. PLACEHOLDER is a const of 16.0 used when no size is known.

## Resolving the source
Lines: 20-55

Source is a private struct holding the sheet url and an Option of Rect. The Option models state the type system can express: None until the atlas or sheet has loaded.

The source function takes a serde_json Value and returns Option of Source. The question mark operator on Option returns None early when the asset key is missing. It reads the url with get, and_then and Value::as_str, and filter drops empty strings. Calling ensure_asset asks the asset cache to start loading. A tuple match on the atlas url and sprite name then chooses the rect: with both present it asks resolve_atlas_rect in the paint crate; otherwise it uses image_info to take the whole image as a rectangle, mapping a width and height pair into a Rect through Option::map and a closure.

```mermaid
flowchart LR
A[Props JSON] --> B[source]
B --> C[ensure_asset]
B --> D[Atlas rect]
D --> E[Source]
```

## Placing a sprite and the image pattern
Lines: 57-129

sprite builds a DrawCommand::Sprite variant with texture, source and destination rects, no rotation, full opacity, no flip and no tint. place first maps a destination point through the pen's transform and scales the width and height, so draw calls are in pen space.

image is the public entry point and returns Result of MappedScene or CanvasSceneError. A let-else binding returns an error when source gives None. The given closure reads width or height from props and falls back to a size value, capturing props and size by reference. A match on the tuple of given width, given height and natural size picks the box: both given, one given and the other scaled by the natural aspect ratio, none given so the natural size, or the placeholder when nothing is known.

The pen is made from the theme and the frame transform, cleared to transparent, and, only when the rect has loaded, a fit string picks the source and destination: fill stretches, cover crops the source with cover_crop, and anything else uses contained_in to letterbox. finish returns the scene.

```mermaid
flowchart LR
A[Given sizes] --> B[Box size]
B --> C[Fit mode]
C --> D[Sprite command]
D --> E[Scene]
```

## Panel sizing
Lines: 131-175

style_px reads a size from the style object, accepting a number or a string ending in px, which strip_suffix and parse handle. Failure at any step gives None through the question mark.

panel_extent turns that Option into a Result with ok_or_else, so a missing value gives CanvasSceneError::MissingField naming the field. panel reads the mode, border slice and border width, requires both extents, rejects a zero or negative size, and notes with gap_once that children are not composed into a Rust scene. gap_once is defined in the base diagnostics module, and presumably reports a gap only the first time.

## Tiling and nine-slice
Lines: 176-246

After clearing the pen, an unloaded rect returns an empty scene early. In repeat mode two nested while loops walk the box in rows and columns, clipping the last tile with min so edge tiles are slivers. In the default mode the border slice is capped at half the source, the drawn border width is scaled down when the box is smaller than two borders, and a closure named part builds one placed sprite from source and destination numbers. It captures pen and the source by reference. Nine calls fill the center, four edges and four corners in a vec macro. The commands are pushed on the pen and finish returns the scene.

```mermaid
flowchart LR
A[Mode] --> B[Repeat tiles]
A --> C[Nine slice]
B --> D[Pen push]
C --> D
```

## Tests and use
Lines: 248-484

The tests use a self-contained fixture, a JSON file loaded with include_str that holds data-URL sheets and atlas. They cover the exact sub-rect drawn, aspect handling, the three fit modes, missing url errors, a reserved box for unknown sprites, nine slices, shrunken borders, repeat tiling with a four pixel sliver, a transparent clear, and the error for a panel with no authored size. Many assertions use matches on error variants.

The sibling code in the diagram module calls image and panel by pattern name. That dispatch is defined elsewhere.
