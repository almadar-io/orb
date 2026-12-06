## What this file is for
Lines: 1-25
confetti_effect.kt defines ConfettiEffectRenderer, the Compose function for the confetti-effect pattern, a burst of colored particles fired when a trigger turns on. It is in generated.patterns.core under atoms. The imports include animation core, android Settings, LocalContext, clearAndSetSemantics and the coroutine delay. The signature is the shared renderer one.

## Props and state
Lines: 26-40
The function reads trigger, duration (default 2000 milliseconds) and particleCount (default 30). It reads the Android animator duration scale from Settings.Global and treats a scale of zero as reduced motion. Three pieces of state live in remember with mutableStateOf: armed, burst and live.

at is an optional fixed time in the burst, read through a chain of safe casts. When at is absent, a clock is created with rememberInfiniteTransition and animateFloat, an infinitely repeating linear tween from zero to the duration. When at is present the clock is null. Declaring clock as a nullable State is a way to run an animation only when it is needed.

## Starting a burst
Lines: 41-53
LaunchedEffect keyed on trigger runs when the trigger value changes. It computes rising as a transition from not armed to triggered, updates armed, and when rising, motion is allowed and at is null, it increments burst, records the start time from System.nanoTime, sets live to true, waits for the duration with delay and sets live to false. Detecting a rising edge keeps a trigger that stays true from firing again.

elapsedAt is a lambda returning the elapsed milliseconds: the fixed at value or the nanoseconds since origin divided by a million. Passing a lambda rather than a value lets the drawing code read time at draw time. particles come from almadarConfetti in AtomKit.kt, remembered by burst and count and seeded with a string including the burst number, so each burst differs but stays reproducible.

```mermaid
stateDiagram-v2
[*] --> Armed
Armed --> Live : trigger rises
Live --> Armed : duration ends
```

## Drawing
Lines: 54-59
A Box fills the width with a minimum height and clearAndSetSemantics with an empty block, which removes it from the accessibility tree since the effect is decorative. While live, or while a fixed at is shown with a trigger and motion allowed, AlmadarConfettiBurst from AtomKit.kt draws the particles over the whole box.

```mermaid
flowchart LR
A[trigger] --> B[LaunchedEffect]
B --> C[live]
C --> D[AlmadarConfettiBurst]
E[almadarConfetti] --> D
```

The registry maps confetti-effect here, and the heavy lifting, the hash, the easing and the canvas drawing, lives in AtomKit.kt.
