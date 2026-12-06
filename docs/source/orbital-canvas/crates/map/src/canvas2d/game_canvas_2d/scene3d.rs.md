## What this file is for
Lines: 1-14
This file paints the draw-scene3d drawable: a lit 3D scene shown inside one rectangle of a 2D canvas. The scene is mapped by the 3D canvas's own mapper, rendered into an offscreen render target sized to the rectangle, and displayed by a sprite over it. Because it is a normal command in the list, it keeps its place in the paint order and moves with the page. It imports the 3D scene builders from the canvas_scene3d module of this crate, defined elsewhere, and two constants: a default pixel ratio of 2 and a clock period of one million milliseconds.

## Gathering the scene and its hit region
Lines: 16-60
paint_scene3d_gathering is a wrapper. It records the output length, calls paint_scene3d, and returns early if nothing was added. For a drawable with no id it increments scene3d_count so that anonymous scenes get names by order. If the node is a pointer region according to hit_id, it finds the sprite the painter produced with find_map and pushes a Region with the sprite's rectangle and rotation. find_map applies a closure that returns Option and stops at the first Some. The Region copies wheel, zoom wheel and drag flags from the node with the takes helpers defined in the parent module.

## Painting the scene into a target
Lines: 62-163
paint_scene3d validates first: a position is required, or a gap is logged once and the function returns Ok; width and height must be finite and above zero; scene must be an object; pixelRatio defaults to 2. Errors use the invalid helper and the question mark operator.

It then resolves animation tracks through a track closure, which asks the animate module for a drawable's value at the current clock. The rest rectangle comes from sprite_dst in the sprite module, then offset and scale tracks give the animated destination, scaled about its centre.

The scene node is cloned and given mode 3d and showGrid false only if those keys are absent, using entry and or_insert, the standard way to set a default in a map. A LiveScene3d recipe is built and scene_at is called. When scene_moves says the scene animates itself, the recipe is saved in gathered.live_scenes3d so a host can re-map just this scene each frame. Finally the function pushes a DrawCommand::Target holding a Scene3D command, sized in pixels with ceil, and a Sprite that reads the target by a texture name with the TARGET_PREFIX. The Box around the scene moves it to the heap, which keeps the enum small.

```mermaid
flowchart LR
A[paint_scene3d] --> B[LiveScene3d]
B --> C[Target command]
C --> D[Sprite command]
D --> E[Region]
```

## Detecting a moving scene
Lines: 165-177
scene_moves is a recursive function over a JSON value. For an array it asks whether any item moves; for an object it checks for an animation object, a shader kind, a draw-fx-layer type, or any nested value that moves. Everything else is false. It shows recursion through match arms on the serde_json Value enum.

## The LiveScene3d recipe
Lines: 179-213
LiveScene3d is a public struct with a public id and private canvas, width and height fields, and it derives Debug, Clone and PartialEq. Its doc comment says a host re-maps just this for a frame, never the whole page. The method scene_at builds a default SceneTheme and calls scene_from_canvas_node_at_epoch when the clock is above zero, or scene_from_canvas_node_themed for the rest pose. If the scene has a nonzero time, it is replaced by the clock reduced with rem_euclid by the period and divided by 1000, which keeps the f32 seconds of a shader precise. rem_euclid always returns a non-negative remainder.

```mermaid
sequenceDiagram
participant Host as Host frame
participant Live as LiveScene3d
participant Map as 3D mapper
Host->>Live: scene_at with clock
Live->>Map: scene_from_canvas_node_at_epoch
Map->>Live: Scene3D
Live->>Host: scene with wrapped time
```

## How the crate uses it
Lines: 214-214
The mapper's walk_paint in mod.rs matches on draw-scene3d and calls paint_scene3d_gathering. mod.rs also re-exports LiveScene3d publicly, so hosts outside the crate can hold the recipes in Gathered and re-map them. scene_moves and the rest are visible to the module through use self::scene3d star.
