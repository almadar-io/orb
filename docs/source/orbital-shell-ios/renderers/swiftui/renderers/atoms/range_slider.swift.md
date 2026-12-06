## What this file is for
Lines: 1-17
This file renders the range-slider pattern, a draggable slider drawn from shapes instead of the system Slider so it matches the theme. It is in the atoms tier of the iOS SwiftUI renderers. RangeSliderAtomView holds props and onEvent, reads the theme and keeps two State values: current, the value, and dragging. An explicit init sets current from the value prop.

## Derived values
Lines: 19-39
Private computed properties read the slider's settings from props. lower is the min, upper is the max but at least one above lower, so the range is never empty, step defaults to 1, and shown clamps the current value into the range. Computed properties have no storage and recompute on each read. trackHeight and thumbSide switch on the size prop and return theme spacing values, with one AlmadarSizes constant for the default track.

## Committing a value
Lines: 41-51
The private function commit takes a raw value. It snaps to the step by subtracting lower, dividing by step, rounding and multiplying back, then clamps into range. A guard returns when nothing changed. Otherwise it stores current and, if an action event is named, copies the declared actionPayload dictionary, adds the new value as a double, and sends the action with props.merging so the envelope carries the merged payload. Everything goes through commit, whether it comes from a drag or from accessibility.

```mermaid
flowchart LR
A[raw value] --> B[snap to step]
B --> C[clamp]
C -->|changed| D[current]
D --> E[action event]
```

## Track and thumb
Lines: 53-92
The private function track takes the width and draws a ZStack. It computes the reach, the width minus the thumb, and an offset from the fraction of the value in the range. It draws a muted pill track, a primary pill filled up to the thumb, and a thumb with an outline and elevation placed by the offset. While dragging, and when showTooltip is true, an inverted label with the value sits above the thumb, positioned with an alignment guide.

A DragGesture with a minimum distance of zero turns the touch position into a fraction of the reach, clamped to 0 to 1, and calls commit. onChanged sets dragging and onEnded clears it. Because the gesture starts at zero distance, a tap on the track also moves the thumb.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Dragging : touch down
Dragging --> Dragging : move commits
Dragging --> Idle : touch up
```

## Body, accessibility and renderer
Lines: 94-131
The body shows a GeometryReader around track and, if showTicks is true, the minimum and maximum labels. The view is dimmed and ignores touches when disabled. The accessibility element ignores children, takes a label, exposes the value, and uses accessibilityAdjustableAction so VoiceOver swipes call commit with one step up or down. onChange of the value prop copies outside changes into current. RangeSliderRenderer wraps the view in AnyView and CorePatternRegistry stores it under range-slider.
