## What this file is for
Lines: 1-6
This file implements frame origins for the 2D canvas mapper. A top-level drawable may name an origin, and it is then placed in that origin's coordinate space and moves with it, exactly as a draw-group at the origin's offset would. The point of the design is that when an origin moves, only its own drawables need to be walked again. The file sits in the game_canvas_2d module of the map crate and pulls the parent's names in with use super star, plus HashMap from the standard library.

## Resolving the origin table
Lines: 7-39
resolve_origins reads the origins object of the frame props and returns a HashMap from id to an offset pair of f32. Each entry can name a parent origin, forming a chain, and the function adds up x and y along the chain until it reaches an entry without a parent. The return type is a Result, so errors travel as CanvasSceneError values built by the invalid helper, which is defined in the parent module.

The loop keeps a seen vector of string slices. If the current id is already in it, the chain has a cycle and the function returns an error. If the chain names an id missing from the table, that is also an error. The strings are borrowed slices with lifetimes tied to the table, so no copying is needed while walking. The match on the optional parent either moves to the parent or breaks out of the loop. When a table is absent or null the function returns an empty map. The as_object call turns a JSON value into a map, or fails with a message.

```mermaid
flowchart LR
A[origins table] --> B[resolve_origins]
B --> C[offset map]
C --> D[offset_of]
```

## Looking up a drawable's offset
Lines: 41-51
offset_of takes a drawable node and the resolved map. It returns Ok of None for a drawable with no origin or an empty origin name, which means it sits on the page. Otherwise it looks the id up with get, copies the pair with copied (tuples of floats are Copy), wraps it in Some, and converts a missing id into an error with ok_or_else. The ok_or_else call builds the error lazily, only when needed.

## Moving a drawable into its origin
Lines: 53-86
move_to_origin takes the offset, the projector, the screen mapping closure as a dyn Fn reference, the gathered data, the output command slice and the starting positions of what the drawable appended. It projects the offset to world coordinates, maps both it and the zero point to the screen, and then calls transform_walked from the group module with a pure translation: scale 1, rotation 0, opacity 1. That is the same routine a draw-group uses, so an origin behaves like a group.

Afterwards it loops over the regions added by this drawable and calls get_or_insert on each region's origin field. get_or_insert sets an Option only if it was empty and returns a mutable reference, so a region that already has an origin keeps it. The dyn Fn parameter is a trait object: a borrowed closure whose concrete type is hidden, called through a vtable.

```mermaid
sequenceDiagram
participant Map as map_drawables
participant Off as offset_of
participant Move as move_to_origin
participant Grp as transform_walked
Map->>Off: drawable node
Off->>Map: offset or None
Map->>Move: offset and walk starts
Move->>Grp: translation only
```

## How the crate uses it
Lines: 87-87
The mapper in mod.rs calls resolve_origins once per frame and offset_of for each top-level drawable. The drawable cache, defined in another module, uses the offset to decide how to replay or walk a drawable. The frame_origins function in mod.rs also calls resolve_origins to report the resolved offsets to the program.
