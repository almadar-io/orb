## What this file is for
Lines: 1-25
flip_container.kt defines FlipContainerRenderer, the Compose function for the flip-container pattern: a container with two faces that turns around its vertical axis like a card. It is in generated.patterns.core under atoms. Imports add animation core, clickable, LocalDensity, graphicsLayer and Role. The signature is the common renderer one.

## The rotation animation
Lines: 26-35
The function reads the children, the flipped flag and the onClick event name. rotation comes from animateFloatAsState, which animates a float toward a target value whenever the target changes. The target is 180 when flipped and 0 otherwise, the duration is the slow entry from LocalAlmadarMotion durationsMs, defaulting to zero when the theme has none, and the label names the animation for tools. The by keyword reads the State as a plain Float.

back is true once the rotation passes ninety degrees, which is the moment the card edge faces the viewer. reach is a camera distance of twelve times the screen density, so the three dimensional tilt looks right on every screen.

```mermaid
stateDiagram-v2
[*] --> Front
Front --> Back : flipped true
Back --> Front : flipped false
```

## Surface and faces
Lines: 36-53
surface is a var Modifier that fills the width and applies graphicsLayer. Inside the layer block, rotationY is the rotation, or the rotation minus 180 once the back face is showing, which stops the back content from appearing mirrored. cameraDistance is set to reach. If an onClick event exists, the surface becomes clickable with the Button role and sends the event with eventEnvelope, with a verification tag.

A Box with the aria label wraps a Column using that surface. It picks the face: the second child when the back is showing and at least two children exist, otherwise the first child. It draws only that face through RenderChild. Only one face is composed at a time.

```mermaid
flowchart LR
A[flipped] --> B[rotation]
B --> C[back]
C --> D[Second child]
C --> E[First child]
```

The registry maps flip-container here, and flip-card style patterns elsewhere reuse the idea of a two child face list.
