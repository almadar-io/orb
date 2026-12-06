## What this file is for
Lines: 1-12
This file renders the timer-display pattern, a clock showing remaining time, used in game and quiz screens. It is in the atoms tier of the iOS SwiftUI renderers. TimerDisplayAtomView holds props and onEvent, reads the theme and the reduce motion setting, and keeps a State flag called blink. The seconds come from the program through props: the view does not count time itself.

## The body
Lines: 13-42
The body reads seconds (default 90), the running flag (default true) and an optional lowThreshold. The low flag uses Optional map: it is true when a threshold exists and the seconds are at or below it and above zero. The text comes from the private text function.

An HStack shows an optional icon asset and the time with monospacedDigit, so the digits do not shift while counting. The font is bold monospaced, sized by the size prop. The color turns red when low. The background is the card color at 0.8 opacity, with a container clip and a border: red when low, green when running and muted when stopped.

When low and motion is allowed, onAppear starts a repeating animation that sets blink to true, and the opacity drops to 0.5 while blinking. Accessibility ignores children, labels the element Timer and gives the text as the value.

```mermaid
stateDiagram-v2
[*] --> Running
Running --> Low : seconds at or below threshold
Running --> Stopped : running false
```

## Formatting
Lines: 44-53
The private function text clamps the seconds to at least zero as an integer, splits it into minutes and the remainder, and switches on the format prop. ss shows the total seconds with an s, countdown shows minutes and a two digit remainder, or just the remainder under a minute, and the default mm:ss uses String(format:) with two digit padding. The format string percent 02d pads with zeros.

## The renderer
Lines: 56-63
TimerDisplayRenderer wraps the view in AnyView and CorePatternRegistry stores it under timer-display.

```mermaid
flowchart LR
A[seconds] --> B[text]
B --> C[mm:ss]
B --> D[ss]
B --> E[countdown]
```
