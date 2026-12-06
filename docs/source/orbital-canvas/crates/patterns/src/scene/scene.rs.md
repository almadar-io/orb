## What this file is for
Lines: 1-44
This is the dispatcher: it takes one render-ui scene, a JSON node, and decides which mapper turns it into a MappedScene. It sits in the patterns crate, between the host and the learning, diagram and game canvas mappers.

The file re-exports everything from orbital_canvas_map::scene with a pub use of a glob, so types such as MappedScene, SceneMemory, PointerEvents, PointerRegion and Emit are reachable from this path although they are defined in the map crate. It imports the crate's diagram and learning modules, the GameRenderPacket, SceneDoc, CanvasSceneError and the game_canvas_2d module.

The function is_scene_pattern says whether a pattern name is one the mapper draws itself: it asks learning::handles and diagram::handles and matches the strings canvas and canvas-2d. The function scene_patterns returns an impl Iterator of static strs, built by chaining the learning pattern list, the diagram list, the svg atoms and the two canvas names, then copied. Returning impl Iterator hides the concrete chain type while staying lazy. The function host_node wraps props under a type key, adds the kernel's canvasTheme if given, and passes the result through exact_ints so whole floats become ints.

## Mapping one node
Lines: 45-160
The map_scene function calls map_scene_cached with a fresh default drawable cache. The core is map_scene_cached. It requires the node to be an object, otherwise returning NotAnObject through ok_or and the question mark. It reads props from a nested props object when there is one, finds the pattern from type, and checks the mode. A 3D mode on canvas, physics, biology or chemistry goes to scene3d_packet. A pattern that learning::handles goes to learning::map, one that diagram::handles goes to diagram::map, and everything else is treated as a game canvas: it prepares the node, maps through from_prepared_doc_cached with the cache and builds the scene with game_canvas_scene.

Pattern matching with the matches macro and an or-pattern inside Some keeps the 3D test short. The function walks_drawables and pattern_walks_drawables tell a host whether a node uses the 2D drawable walk, which is not the case for a graph canvas, a 3D canvas, or any learning or diagram pattern. The function map_scene_doc_with is the variant for a scene whose drawables are held apart in a SceneDoc: it resets the SceneMemory when the pattern changes, and only newly themed drawables are walked again.

```mermaid
flowchart LR
A[map_scene] --> B[3D packet]
A --> C[learning map]
A --> D[diagram map]
A --> E[game canvas]
```

## Building the scene and the 3D packet
Lines: 161-269
The function game_canvas_scene turns the gathered results into a MappedScene. It reads five pointer event names from the node into PointerEvents using a small closure, builds PointerRegion values from the gathered regions with iterators and clone, sorts the semantic nodes by order with total_cmp, and finally fills the rest with struct update syntax from MappedScene::drawn of the packet.

The function scene3d_packet makes a 3D canvas into one Scene3D draw command. It takes the host canvasTheme out of the node, builds a SceneTheme from it or a default, and then picks a builder: the canvas builder for the canvas pattern, or learning_scene3d for the learning patterns. The result is boxed into DrawCommand::Scene3D inside a GameRenderPacket, with the rest set from Default.

The function map_scene_with adds memory. It resets the memory if the pattern differs, routes graph-canvas to the graph mapper which keeps layout and view across re-maps, and otherwise defers to map_scene_cached with the memory's drawable cache. The function scene_size maps the node and returns the packet width and height.

```mermaid
sequenceDiagram
participant H as Host
participant M as map_scene_with
participant G as graph mapper
H->>M: node and memory
M->>G: graph-canvas
G-->>M: scene
M-->>H: MappedScene
```

## Tests and how the crate uses the file
Lines: 270-532
The test module checks each route. A host canvasTheme must light a 3D scene, with the ambient value reaching the lights, and a theme without the scene axis must equal the default. SceneTheme parsing reads ground, tones and the scene axis and rejects a flat value that is not a boolean. A currentColor tone is left unset.

The scene_patterns test makes sure the registry names appear and a scene-only kind such as mermaid does not. Two tests show that a host node reads a whole float as the int it is, so semantic level 2.0 equals 2, while a level of 2.5 is refused with InvalidProp. Others check that an authored 3D canvas and a 3D learning canvas route to one Scene3D command, while a 2D learning canvas does not. Emit's delivered method wraps a payload under its declared argument name. Size tests check learning canvases and orbital painter worlds, and the last test checks pointer regions only exist for hit drawables and carry the DOWN and MOVE events.

This file is reached through the scene module declared in the crate root, and every host calls its functions, host_node, map_scene, map_scene_with, map_scene_doc_with and scene_size, to turn a pattern node into a draw packet.
