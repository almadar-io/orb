## What this file is for
Lines: 1-15
This file renders the confetti-effect pattern, a burst of particles that plays when a trigger turns on. It is in the atoms tier of the iOS SwiftUI renderers. ConfettiEffectAtomView holds props and onEvent, reads the theme and the reduce motion setting, and keeps four State values: burst, a counter, started, the start time, live, whether a burst is running, and armed, whether the trigger was already on.

## Arming a burst
Lines: 16-24
The private function sync takes the trigger value. A burst starts only on a rising edge: rising is true when the trigger is on and armed is false. It then stores armed, and if rising and motion is allowed it increments burst, records the start Date and sets live. This means holding the trigger on does not replay the effect, and reduced motion users never see it.

## Drawing particles
Lines: 26-36
The private function drawn returns some View. It builds an AtomConfettiBurst with particles from AtomFx.confetti, using the particleCount prop (default 30) and a seed string, plus the elapsed time and the life duration. AtomConfettiBurst and AtomFx are defined elsewhere. The seed makes the particle layout deterministic.

```mermaid
flowchart LR
A[sync] --> B[live and burst]
B --> C[drawn]
C --> D[AtomConfettiBurst]
```

## The body and timing
Lines: 38-64
The body reads the duration in milliseconds, default 2000. A comment explains a native only test seam: if an at prop exists it pins one frame at that many milliseconds when trigger is true. Otherwise a TimelineView with an animation schedule, paused when not live, calls its closure every frame and draws with the elapsed time since started, converted from seconds to milliseconds. The seed includes the burst counter so each burst differs.

The view fills the width with a minimum height from AlmadarSizes.w64, ignores touches and is hidden from accessibility. onAppear and onChange call sync. A task modifier keyed by burst restarts when the counter changes. It guards on live, then sleeps for the duration with Task.sleep inside do and catch, a Swift error handling pattern, and clears live. If the task is cancelled, sleep throws and the function returns.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Live : trigger rises
Live --> Idle : duration elapsed
```

## The renderer
Lines: 67-74
ConfettiEffectRenderer wraps the view in AnyView. CorePatternRegistry registers it under confetti-effect.
