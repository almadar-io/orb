## What this file is for
Lines: 1-12
This file renders the status-dot pattern, a small colored circle that shows state such as online or busy, with an optional pulse. It is in the atoms tier of the iOS SwiftUI renderers. StatusDotAtomView holds props and onEvent, reads the theme and the reduce motion setting, and keeps a State flag called pulsing.

## The body
Lines: 13-27
The body reads the status, default offline, and picks a tint with AtomKit.statusColor. The side comes from the size prop. The pulse is on only when the pulse prop is true and motion is not reduced.

The dot is a pill shape filled with the tint at a fixed square frame. An overlay draws a ring of the same shape, stroked with the tint at 0.4 opacity, that scales up to 1.8 times and fades to zero when pulsing is true. The onAppear block starts the animation if pulse is on, using withAnimation with an ease out curve that repeats forever without autoreverse, so the ring grows, fades and starts again. The accessibility label is the label prop or the status text, with children ignored.

```mermaid
stateDiagram-v2
[*] --> Still
Still --> Pulsing : onAppear and pulse
```

## Size and renderer
Lines: 29-45
The private function side maps sm, lg and the default to theme spacing sums. StatusDotRenderer wraps the view in AnyView and CorePatternRegistry stores it under status-dot. AvatarAtomView draws its own status dot with the same AtomKit.statusColor helper rather than this atom.

```mermaid
flowchart LR
A[status] --> B[statusColor]
B --> C[dot]
B --> D[pulse ring]
```
