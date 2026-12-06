## What this file is for
Lines: 1-31
This file renders the geometric pattern molecule, a faint tiled decoration used as a background or a frame. It is in the iOS shell's SwiftUI renderers, molecules tier.

GeometricPatternMoleculeView is a struct conforming to View with props, onEvent and the theme. Two private constants, tileBase of sixty and stripBase of forty, are base sizes in points. The computed scale reads a float prop, and tile multiplies it by the base.

The body reads a mode string. In frame mode it stacks a decorative strip, the children and another strip in a VStack. In every other mode it draws tiles filling the space. The strip property is just tiles in background mode with a fixed height.

```mermaid
flowchart LR
A[Mode] --> B[Frame]
A --> C[Tiles]
B --> D[Strip children strip]
```

## Tiling
Lines: 33-61
The tileProps property builds one props dictionary shared by every tile: variant defaulting to star8, the tile size, a color and a stroke width. The tiles function uses GeometryReader, which hands the closure the container's size. It divides width and height by the tile size, rounding up, to get column and row counts, guarded against a zero size.

Nested ForEach loops place a PatternTileRenderer at each column and row with an offset. The tile renderer is defined elsewhere. The grid is framed, masked by the fade view, given a low default opacity of 0.06, clipped, made hit test free, and hidden from accessibility because it is decoration only.

## Fade masks
Lines: 63-80
The fade function is a ViewBuilder switching on mode. Used as a mask, solid areas show the pattern and clear areas hide it. The left and right modes use a LinearGradient that is solid at one edge and clear toward the middle. The dual mode keeps both edges solid with four stops. The around mode uses a RadialGradient that is clear in the center and solid outside, so the pattern frames the content. The default is fully solid.

```mermaid
stateDiagram-v2
[*] --> Background
Background --> Left : left
Background --> Right : right
Background --> Dual : dual
Background --> Around : around
```

## The public renderer
Lines: 82-89
GeometricPatternRenderer is the ViewBuilder entry returning AnyView. It takes props, an unused modifier and an escaping onEvent. The renderer registry, defined elsewhere in the shell, calls it for the geometric pattern name.
