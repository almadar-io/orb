## What this file is for
Lines: 1-125
This is the root module of the game_canvas_2d mapper in the orbital-canvas map crate. It turns the props of a canvas-2d pattern, a tree of drawables such as draw-sprite, draw-shape and draw-text, into a screen-space display-list packet that a host can paint. The header comments say it is an exact port of the web host, and they list the known gaps, which are skipped and logged once rather than drawn wrongly.

The imports pull in the packet types from orbital_canvas_base, the projector, the path parser and the asset and atlas helpers from orbital_canvas_paint, and serde_json Value, the dynamically typed JSON tree the whole mapper reads. Two constants follow: NS, a logging namespace, and BACKGROUND_FALLBACK, a dark colour used when no bgColor is given. The function fit_zoom computes a zoom that fits a board of a given projection into 85 percent of the viewport, using match on the Projection enum with a wildcard arm for the isometric case.

Region is a public struct that describes a pointer area: an id, a rectangle, a rotation and flags for wheel, zoom wheel, fixed and drag, plus an optional origin offset. Gathered collects what the walk produces besides drawing commands: regions, measured texts, text hits and semantic nodes as public fields, and private fields for texts, labels, pinned ranges, animations and live 3D scenes. Because the private fields lack pub, code outside this module cannot touch them. Both types derive Debug, Clone and PartialEq, and Gathered also derives Default, which gives an empty value for free.

Small helpers follow: invalid builds a CanvasSceneError::InvalidProp, hit_id returns the id of a drawable marked hit, and takes_wheel, takes_zoom_wheel and takes_drag read boolean flags.

```mermaid
flowchart LR
A[props Value] --> B[from_props]
B --> C[GameRenderPacket]
B --> D[Gathered]
D --> E[Region]
```

## Entry points and the main walk
Lines: 126-388
A ladder of functions leads to one worker. from_props calls from_props_at with a clock of zero; that calls from_props_mapped, which drops the Gathered part of the result with map; that calls from_props_sized, then from_props_cached with a fresh DrawableCache, then from_props_cached_at, which reads the drawables array and calls map_drawables. Each layer adds one parameter and keeps the callers simple. frame_origins returns the resolved origins sorted by id.

map_drawables is generic over D with a bound SharedDrawable, a trait defined in the drawable_cache module, so it can walk either owned or shared drawables. It chooses the world size from props, or from the viewport, reads the scale and projection, and scans all positions to find the extent of the scene. From these it decides whether there is a grid, the zoom, the base offset for diamond layouts and the camera. A to_screen closure maps world coordinates to the screen using the camera and zoom, and it is passed down as a borrowed dyn Fn.

It pushes a Clear command for the background, adds an optional background image, and records that range as pinned. It then starts the cache, resolves origins, and for each drawable either replays a cached output or walks it. Afterwards it resolves each labelledBy and valueFrom reference against the gathered texts, returns errors for unknown names, checks target cycles, and builds the GameRenderPacket. The mem::take calls move vectors out of gathered, leaving empty ones in place.

## Canvas node entry points and prepared documents
Lines: 389-598
The second family of entry points accepts a render-ui canvas node. The comments say this is the Rust twin of two web stages: one routes children into drawables and one maps the neutral camera object onto the 2D host's names. Variants exist for a clock, for a mapped result with regions, for a cache, and for a given viewport. prepare_canvas_node does the preparation once so many clocks can be mapped later with from_prepared_at, and from_prepared_settled passes a settled flag so unchanged drawables can be replayed from the cache.

PreparedDoc holds the prepared props and an optional Arc of a vector of Arc values, the shared, reference-counted drawables. ThemeMemo remembers each themed drawable by pointer, with a Weak reference to detect that the source is the same. prepare_doc reuses a themed drawable when its source Arc is unchanged under the same theme, using Arc::ptr_eq, and otherwise clones and themes it. This shows shared ownership with Arc and Weak, which avoids copying large scenes between frames. The from_prepared_doc functions repeat the cached, at, and settled ladder for a PreparedDoc.

```mermaid
flowchart LR
A[canvas node] --> B[prepare_canvas_node]
B --> C[PreparedDoc]
C --> D[from_prepared_doc_cached]
D --> E[map_drawables]
```

## Preparing canvas props
Lines: 599-676
canvas_node_props_split reads the node as an object, uses nested props when present, and refuses any mode other than 2d with UnsupportedMode. It clones the fields, removes type, takes the host theme and theme layer, and applies the theme. If drawables are not listed apart, children become drawables through to_drawable_nodes. The neutral camera object is mapped: zoom becomes scale and pos becomes cameraPos, but only when the explicit keys are absent. backgroundColor becomes bgColor the same way. to_drawable_nodes accepts one child or an array, and uses filter_map with the question mark on Option to drop children that are not objects or lack a type.

## Walking one drawable
Lines: 678-845
walk paints one drawable and then records bookkeeping. It remembers list lengths, handles an epoch animation by painting the node at rest, and records a packet Animation spanning the commands it added. A fixed drawable marks its regions, text hits and semantic nodes as fixed and records a pinned range. It then stores the painted text of a draw-text with an id, and, if the node has a semantic object, builds a SemanticNode from it. The rectangle comes from the region with the same id or from commands_bounds.

Each field is read and validated: a semantic node takes its name from name or labelledBy, not both; its value from value or valueFrom, not both; the level must be 1 to 6; href, expanded and owner have their own checks. The local closures text, flag and index read strings, booleans and indexes from the semantic object. Errors use invalid with a field path.

## Dispatching on the drawable type
Lines: 846-900
walk_paint first validates the animation start with start_ms and checks that a path shape has a positive scale. It then matches on the type string. The opening arms send draw-sprite to paint_sprite_gathering, draw-scene3d to paint_scene3d_gathering, draw-shape to paint_shape and draw-text to paint_text. Each arm passes the same seven arguments, the projector, the screen mapping, the zoom, the clock, the gathered data and the output list.

```mermaid
flowchart LR
A[walk] --> B[walk_paint]
B --> C[sprite]
B --> D[shape]
B --> E[scene3d]
B --> F[3 more kinds]
```

## The remaining drawable kinds
Lines: 901-1001
The match continues. A draw-skinned-mesh is delegated to the skinned_mesh_2d module and its two error kinds are mapped to CanvasSceneError variants. Layer types, draw-sprite-layer, draw-shape-layer and draw-text-layer, loop over their items and use the atom painter of the layer, not the item's own type. draw-group calls paint_group. draw-emitter expands to particles with the emitter module and walks each of them, and draw-fx-layer expands through fx_projection in the base crate. The final wildcard arm skips unknown types silently, a comment noting parity with the React host.

## Helpers for colours and positions
Lines: 1003-1111
paint_drawables is a public function that paints a slice of drawables with a colour resolver, walking each with a fresh Gathered. resolve_drawable_colors clones a node and rewrites its fill, stroke or colour strings through a resolve function passed as dyn Fn, recursing through groups and layers. items returns a slice of children or an empty slice, using unwrap_or with a static empty slice. collect_positions and collect_positions_from gather scene positions with a sink closure, adding a group's position to its children, which feeds the extent used in map_drawables.

## Small getters and module wiring
Lines: 1113-1163
parse_scene_pos and parse_xywh read numbers from JSON with the question mark operator inside a function returning Option, a compact way to fail on any missing field. get_f32 and get_string are the public getters used across all submodules. The end of the file declares the submodules: animation, drawable_cache, editing, group, origin, paragraph, scene3d, shape, sprite, text and tests. It re-exports with pub use for the public items and use self for private glob imports, so each submodule shares helpers without exposing them. The tests module is compiled only under cfg test. The rest of the crate uses this file as the one drawable walk: hosts call the from_ functions to get a packet and its regions.
