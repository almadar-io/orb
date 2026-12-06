## What this file is for
Lines: 1-11
This file renders the icon pattern, a single symbol that can spin or pulse. It is in the atoms tier of the iOS SwiftUI renderers. IconAtomView holds props and onEvent, reads the theme and keeps a State flag called animating.

## The body
Lines: 12-34
The body reads the icon name from the icon prop with the name prop as fallback, a dimension from AtomKit.iconSize using the size prop (default md), the animation, the aria-label and an optional color. The image is Image(systemName:) fed by IconMap.resolve, so web style names become SF Symbols with a fallback. It is made resizable and scaled to fit inside a square frame.

The color is the theme foreground unless a color name is given, in which case AtomKit.tone converts it. A rotation of 360 degrees applies when the animation is spin and animating is true, and opacity drops to 0.4 for pulse while animating.

The onAppear block starts the animation. For spin it calls withAnimation with a linear curve twice the theme's dramatic duration repeating forever without autoreverse, and sets animating to true inside. For pulse it uses an ease in out curve with autoreverse. withAnimation makes the state change animate, and repeatForever turns the animation into a loop.

An icon with no aria-label is hidden from accessibility, since it is decoration.

```mermaid
stateDiagram-v2
[*] --> Still
Still --> Spinning : animation spin
Still --> Pulsing : animation pulse
```

## The renderer
Lines: 37-44
IconRenderer wraps the view in AnyView and CorePatternRegistry stores it under icon. Many other renderers draw icons directly with IconMap.resolve instead of going through this atom.

```mermaid
flowchart LR
A[icon prop] --> B[IconMap resolve]
B --> C[Image systemName]
C --> D[IconAtomView]
```
