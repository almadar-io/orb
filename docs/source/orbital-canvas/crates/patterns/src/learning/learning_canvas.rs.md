## What this file is for
Lines: 1-23

This file is the mapper for the learning-canvas pattern, the declarative atom itself. It draws the authored shapes as given, plus readouts and traces, and optionally projected drawables on top. It is one of eight mappers in the learning module and the simplest one, because the shapes come straight from props instead of being derived.

The single public function is map. It takes the props as a borrowed JSON value and an optional viewport pair, and returns a Result of MappedScene or CanvasSceneError. It builds a CanvasSpec with from_props using a default size of 600 by 400 and the parsed shapes, then fills the particles with the question mark operator, which returns early on a bad particles prop. It resolves the theme and calls render from the canvas module.

```mermaid
flowchart LR
A[map] --> B[from_props]
A --> C[parse_particles]
A --> D[theme_for]
A --> E[render]
```

## Drawables and the projector
Lines: 24-64

After the base scene is rendered, the function looks for a drawables array and a projector. A tuple pattern inside if let only succeeds when both exist, and filter drops an empty drawables array. The projector is built by projector_of, a private function that returns Option and uses the question mark operator to bail out as soon as a required field is missing or has the wrong type.

projector_of reads tileWidth, floorHeight, diamondTopY, squareGrid and worldPixelDirect. A chain of if branches picks the Projection variant: Free when world pixel direct is set, Flat for a square grid, and Isometric otherwise. The Projector struct itself is defined in orbital_canvas_base. The code fills fixed values for scale, base offset and plot.

The paint step takes a closure resolve that turns a color name into a CSS string through the theme, and another closure mapping scene points through the fit transform. Passing closures as references to paint_drawables shows closures as arguments: the callee takes them as trait objects or generic parameters, and here they are borrowed with an ampersand. The resulting commands are appended after the scene commands, so drawables paint last.

```mermaid
flowchart LR
A[drawables] --> B[projector_of]
B --> C[Projection]
C --> D[paint_drawables]
D --> E[Draw commands]
```

## Tests
Lines: 66-264

The tests build a scene from the std-learn-hotspot behavior at its defaults: five circles and five labels on a 600 by 380 canvas that sends TAP_SHAPE. They check the drawn circles are solid and the labels count, that a non solid fill style changes alpha, that taps emit the id, type and index payload while misses emit nothing, that the viewport fit keeps taps aligned, and that readouts and traces add commands.

Further tests check that drawables paint at their projected cell, at half scale in a smaller viewport, and that drawables without a projector or with an empty list add nothing. The last two tests cover onShapeHover as an alternate event and the control that only click fires when no hover is set. The json! macro builds the test props, and let-else with panic is used to unpack enum variants.

## How the crate uses it
Lines: 264-264
The learning module mod.rs lists learning_canvas as a module and its map function dispatches the learning-canvas pattern name to this file. Other mappers rely on the same canvas atom, but only this one parses particles from props and handles drawables with a projector. The shape parsing, theme color conversion and the Projector type are defined elsewhere in the crate and in orbital_canvas_base.
