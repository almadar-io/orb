## What this file is for
Lines: 1-37
This file renders visual effects on top of a screen: confetti, flashes, glowing edges, floating text, sparkles and a screen shake. It sits in the molecules tier of the Android shell. It has one public composable, FxOverlayRenderer, and one private composable, FxOverlayNode, plus three private helpers.

fxShakeSteps is a private top-level list of offsets used for the shake curve. fxLifeMs reads ttl and maxTtl from an item with safe casts to JsonPrimitive and floatOrNull, takes the largest of them and 1, and multiplies by tickMs to give the effect's lifetime in milliseconds. fxNumber reads one optional float. Private top-level functions are visible only inside this file, which is Kotlin's module-level privacy.

```mermaid
flowchart LR
A[item] --> B[fxLifeMs]
A --> C[fxNumber]
B --> D[FxOverlayNode]
C --> D
```

## One effect node
Lines: 38-105
FxOverlayNode draws a single effect. It builds a clock: when no fixed time at is given, rememberInfiniteTransition and animateFloat produce a looping value from zero to the lifetime. remember(id) keeps values stable per effect id, and a LaunchedEffect waits for the lifetime with delay and then sets finished, after which the node returns early and draws nothing. LaunchedEffect starts a coroutine tied to the composition. When at is given, the time is taken from it instead, which makes frames reproducible.

Progress is elapsed divided by life, clamped to between zero and one. A when on the effect name picks the drawing. Confetti calls AlmadarConfettiBurst, flash fills the screen with a fading color, streak-glow draws four gradient bands along the edges on a Canvas, and float-text measures its child with a custom layout block and lifts and fades the text using graphicsLayer. Easing helpers such as almadarFxEaseOut are defined elsewhere.

## Sparkle and shake
Lines: 106-130
Shake draws nothing here because the parent handles it. The else branch is the sparkle default: for each of a counted number of particles a hash of the id and index gives a stable offset, size and delay, and drawCircle paints each one, growing then shrinking. The hash makes the output deterministic without random state.

```mermaid
stateDiagram-v2
[*] --> Running
Running --> Finished : delay span
Finished --> [*]
```

## The public renderer
Lines: 131-181
FxOverlayRenderer reads tickMs, the optional at, and the items, keeping only those with a string id whose space is not world. The layer lambda draws all nodes in a clipped box, and key per id keeps each node's state separate. When the overlay has children, it computes a shake offset by interpolating fxShakeSteps over six slots, shifts the children column with translationX, and draws the layer on top using matchParentSize. Without children it is an empty box of at least a minimum height holding the layer.

```mermaid
flowchart LR
A[items] --> B[layer]
C[shake item] --> D[shift]
D --> E[children]
B --> F[Box]
```

The renderer registry maps the fx overlay pattern to this function.
