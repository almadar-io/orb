## What this file is for
Lines: 1-33
The learning canvases have a 3D mode, but some of their families, readouts, traces, shapes, physics meters and the chemistry equation, are still best drawn as 2D. This file draws them with the 2D learning mapper over the Scene3D draw command, and also bridges a click on a picked mesh into the payload the molecule's onShapeClick event expects, called get3DClickPayload on the web.

The imports are the learning module, DrawCommand, CanvasSceneError and serde_json items. A type alias Fields names a serde_json Map from String to Value. Four consts of string slices say which prop families are overlaid: COMMON_OVERLAY for shapes, readouts and traces, PHYSICS_OVERLAY for meters, CHEMISTRY_OVERLAY for equation and equationColor, and LAYOUT for width, height and series. The private function fields returns the pattern name and its field map as a tuple, reading from a nested props object when present and failing with a typed error when type is missing. The returned references share a lifetime with the input node, which elided lifetimes express.

## The 2D overlay
Lines: 34-66
The public function learning_overlay_2d takes a node and a viewport pair and returns the commands to paint after the scene. It picks the extra families by pattern with a match: physics gets meters, chemistry gets the equation, biology gets none, and any other pattern is an error. A closure named declared checks that a key is present and not null.

If no overlay family is declared it returns an empty Vec early. Otherwise it copies only the layout and overlay keys into a fresh Fields map, using chain on iterators to join several slices, and hands that to learning::map. Hence the 2D mapper draws exactly those families with its contain-fit layout. The result begins with a Clear command for the ground, which this function must not repaint over the 3D scene, so it advances the iterator once and matches: if the first command is Clear it returns the rest by collect, and otherwise it returns an error that names what it saw.

```mermaid
flowchart LR
A[node] --> B[Pick families]
B --> C[Props subset]
C --> D[learning map]
D --> E[Drop Clear]
```

## The click payload
Lines: 67-107
The function learning_click_payload answers which item a picked mesh id belongs to. It builds a Vec of named lists for the pattern: physics searches vectors3d and then bodies, biology searches helix3d rungs and then nodes, and chemistry searches atoms. Each entry pairs a String name with a reference to a Value, and a missing key is Value::Null through unwrap_or on a static null.

Then it loops through the lists. A null list is skipped with continue, an array is scanned with enumerate, and anything else is an error naming pattern and list. When an item's id equals the picked id and the id is not empty, the index is stored, so a later list wins an id it shares, which is why a body or node beats a vector or rung. The result is a json macro object holding id and index, with minus one when nothing matched.

## Errors and tests
Lines: 108-192
The helper bad builds a CanvasSceneError::InvalidProp from a field name and anything that implements Display, using an impl Display parameter so callers can pass a str or a formatted String.

The tests check that readouts and meters produce commands with no Clear and text containing KE, that a bare node produces none, that an equation overlays chemistry while biology has none and a plain canvas is an error. Click tests check that a shared id resolves to the body index, an unknown id gives minus one, biology maps rungs then nodes, chemistry maps atoms, and a malformed atoms object reports the field chemistry-canvas.atoms.

How the crate uses it: the crate root declares this file as the module learning_overlay3d. A host that paints a 3D learning scene calls learning_overlay_2d after the scene command and learning_click_payload on a pick, while the scene dispatcher and the learning_scene3d module are defined elsewhere.

```mermaid
sequenceDiagram
participant H as Host
participant O as overlay
participant L as learning
H->>O: learning_overlay_2d
O->>L: map props
L-->>O: packet
O-->>H: commands
```
