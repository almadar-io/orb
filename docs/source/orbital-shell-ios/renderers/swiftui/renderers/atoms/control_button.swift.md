## What this file is for
Lines: 1-11
This file renders the control-button pattern, a round or square on-screen control, such as a game pad key, that reports press and release. It is in the atoms tier of the iOS SwiftUI renderers. ControlButtonAtomView holds props and onEvent, reads the theme and keeps a State flag called held.

## Look and content
Lines: 12-35
The body reads pressEvent, releaseEvent and disabled. The lit flag uses the pressed prop when given, else the local held state, through optional chaining and the double question mark. The size token becomes a side length via the side function, and the variant becomes a tone via tone. A circular shape uses the pill role and half the side as radius.

The content is a ZStack showing the first available of an asset image, an icon at a large bold size, or a text label. Each branch is an if, else if chain inside a ViewBuilder.

## Press and release gestures
Lines: 36-67
Modifiers apply the tone colors, a fixed frame, a clip shape, a border that uses the foreground color when lit, a small shrink while lit, and a dimmed opacity when disabled.

The gesture is a DragGesture with a minimum distance of zero, which fires on touch down. onChanged sends the press event once, using a guard on disabled and held, and sets held. onEnded sends the release event and clears held. This gives real press and release timing that a plain button tap does not.

For accessibility the children are ignored, the label comes from aria-label, label or icon, the button trait is added, and an accessibility action sends press then release together so assistive tech can activate the control. atomAction tags the view with the press event or the release event.

```mermaid
sequenceDiagram
participant Finger
participant Control as ControlButtonAtomView
participant Host as onEvent
Finger->>Control: touch down
Control->>Host: pressEvent
Finger->>Control: touch up
Control->>Host: releaseEvent
```

## Tone and size helpers
Lines: 69-98
The private tone function switches on the variant and returns an AtomTone, a struct defined elsewhere with background, foreground, border and raised fields. Primary uses the primary colors, ghost uses a clear background, and the default uses the secondary colors. The side function maps sm, lg and xl to sums of theme spacing values and defaults to space12 plus space2.

ControlButtonRenderer wraps the view in AnyView, and CorePatternRegistry stores it under control-button.

```mermaid
flowchart LR
A[variant] --> B[tone]
C[size] --> D[side]
B --> E[ControlButtonAtomView]
D --> E
```
