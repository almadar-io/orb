## What this file is for
Lines: 1-11
This file renders the flip-container pattern, a two-faced card that turns over. It is in the atoms tier of the iOS SwiftUI renderers. FlipContainerAtomView holds props and onEvent, reads the theme and the reduce motion setting from the environment.

## The body
Lines: 12-31
The body reads the flipped flag, the onClick event name, and the child nodes from AtomKit.nodes. The first child is the front face and the second the back. A ZStack lays all faces on top of each other. ForEach over the indices decides per face: isFront is index zero, and visible is the front when not flipped and any other face when flipped.

Each face is drawn with RenderChild, given an opacity of 1 or 0, a 3D rotation about the vertical axis of 180 degrees when its side is hidden, and hit testing only while visible. The rotation matters because the back face is drawn mirrored and the 180 degree turn corrects that. The condition flipped == isFront is true for the hidden faces.

The animation uses the theme's expand animation unless reduce motion is on, and follows changes of flipped. A tap sends the onClick event with eventEnvelope(props). The button trait is added only when an event exists, and atomAction tags the view for the verifier.

```mermaid
stateDiagram-v2
[*] --> Front
Front --> Back : flipped true
Back --> Front : flipped false
```

## The renderer
Lines: 34-41
FlipContainerRenderer wraps the view in AnyView and CorePatternRegistry stores it under flip-container. The flipped value comes from props, so the kernel owns the state and the shell only animates between the two faces.

```mermaid
flowchart LR
A[FlipContainerAtomView] --> B[front face]
A --> C[back face]
A --> D[RenderChild]
```
