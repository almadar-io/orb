## What this file is for
Lines: 1-27
image.kt defines ImageRenderer, the Compose function for the image pattern: a picture from a URL with an aspect ratio, rounded corners, a fit mode and an optional border. It is in generated.patterns.core under atoms. Imports add background, border, clip, ContentScale and Coil's SubcomposeAsyncImage family. The signature is the shared one with props, modifier and onEvent.

## Source, aspect, corner and fit
Lines: 28-52
The function reads the palette, the alt text and the source from assetUrl. If the source is empty it does a bare return, so nothing is drawn, a deliberate choice that avoids a broken frame. Three when expressions turn string props into values. aspect maps names such as 1/1, 4/3 and 16/9 to float ratios, with zero meaning auto. corner maps rounded to an AlmadarCorner enum value, and almadarShape converts it to a Shape. scale maps fit to a Compose ContentScale: contain and scale-down to Fit, fill to FillBounds, none to None and the default to Crop.

## The frame modifier
Lines: 53-56
frame is a var Modifier that fills the width, then uses aspectRatio when a ratio is set or a minimum height of five default icon sizes otherwise, then clips to the shape and adds a drawn border if bordered is true. Each step reassigns the immutable chain.

```mermaid
flowchart LR
A[aspect] --> D[frame]
B[corner] --> D
C[bordered] --> D
D --> E[Box]
```

## Loading the image
Lines: 57-75
A Box with the frame, a muted background and an accessibility label draws the image. The label is aria-label, else the alt text, else the source. SubcomposeAsyncImage loads with the shared loader and the chosen content scale, with a null content description since the Box carries it.

The trailing lambda uses a when on painter.state. Success draws the real content, Error draws an image icon in the muted color, and any other state, which means still loading, draws an empty Box that fills the space, so the muted background shows while waiting.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Success : decoded
Loading --> Error : failed
```

The registry maps image to this function, and AtomKit.kt provides the loader that includes the SVG decoder.
