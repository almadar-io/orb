## What this file is for
Lines: 1-139
This is the pixel-check test module for the 3D renderer, declared in scene3d/mod.rs under cfg(test). Its header says every test returns early when the machine has no GPU adapter, so the suite passes on machines without graphics. It imports Renderer3D from the render module and the model and geometry types from the base crate.

The helpers set up a scene. renderer returns an Option, using the question-mark operator after ok on a Result. camera builds a perspective camera. scene builds a Scene3D with lights and a shadow flag. instance makes a MeshInstance that casts and receives shadows. sun builds a directional light, using the bool method then_some to create shadow settings only when asked.

draw renders into an sRGB target and reads it back. dump writes the frame as a PNG when an environment variable named in the code is set, which is useful for looking at a failure. pixel, luma, ground and white are small helpers; ground rotates a plane to lie flat.

```mermaid
flowchart LR
A[renderer] --> B[draw]
C[scene and sun] --> B
D[instance] --> C
B --> E[pixel and luma]
```

## Lighting, shadow and blending tests
Lines: 140-266
The first test lights a sphere with a sun and checks that the top is brighter than the bottom by a margin, with a control that the corner stays background. The shadow test puts a box above a floor and checks that the floor under the box is darker than beside it, and that without shadows the floor is evenly lit. A closure named screen projects a world point to pixels through the base crate's view_projection.

The basic material test checks that a Basic material ignores light and paints its color, using srgb_to_linear for the expected value. The transparency test layers a half-transparent red plane over a blue one and checks that both red and blue show.

## Multisampling, caching and 2D over 3D
Lines: 267-396
The multisampling test counts pixels that are neither black nor white. With one sample there must be none and with four there must be some, so the edge is softened. The closure partial filters chunks of four bytes.

The cache test draws two instances of the same mesh and asserts cached_meshes is one, proving content-keyed upload. The packet test builds a GameRenderPacket with a Scene3D command followed by a 2D quad command, renders through the shared device renderer, and checks the quad paints over the scene while the scene still shows elsewhere. Box::new wraps the scene in the draw command, since the enum variant holds it boxed.

```mermaid
sequenceDiagram
participant T as Test
participant P as Painter
participant G as GPU
T->>P: packet with scene and quad
P->>G: draw 3D then 2D
T->>G: read back pixels
```

## Grid and mapped canvas scenes
Lines: 397-536
The grid test builds a Grid struct and renders it from above and from below. Lines show only from above, matching drei, so the count of lit pixels is positive above and zero below.

The mapped scene test builds a JSON canvas node with the serde_json json macro, then converts it to a Scene3D with scene_from_canvas_node from the map crate. It renders at 512 pixels and counts warm pixels, proving the box and torus appear. The background test renders an empty scene to a non-sRGB and an sRGB target and checks the same hex color results in both, showing the clear color is encoded by hand for the non-sRGB format.

## Billboards, sprites, labels and outlines
Lines: 537-714
The helpers flat_white, png, mapped and screen set up flat materials, encode images and map nodes. The billboard test renders a quad from four camera positions and checks it stays facing the camera, with a control that a plain quad is edge-on from the side.

The sprite test registers a two-pixel image with one faint and one solid texel and checks that cutout removes the faint texel while the control blends it. The label test renders mapped text and checks that all glyph pixels sit above the anchor and center on the lifted label, using flat_map to enumerate pixel coordinates and a sum divided by a count for the mean. An empty label draws nothing.

The outline test renders a red sphere with a green outline and counts green rim pixels and red interior pixels, then repeats with a null outline as a control, using serde_json::Value::Null.

## How the crate uses it
Lines: 715-715
Nothing outside the scene3d module calls this file, since it is compiled only for tests. It exercises Renderer3D end to end and the mapping from canvas nodes, and it is the older, broader sibling of the integration tests in the render folder. The renderer, scene model, geometry, map and paint crates are defined elsewhere.
