## What this file is for
Lines: 1-20
animated_reveal.kt defines AnimatedRevealRenderer, the Compose function behind the animated-reveal pattern. It wraps its children and fades or slides them into view, with optional events fired when the block enters, leaves or finishes revealing. It is in generated.patterns.core under atoms. The extra import of androidx.compose.animation.core brings in tween and the animation specs.

The signature is the common renderer one: props as JsonElement, a Modifier and an onEvent callback taking an event name and an optional JSON payload.

## Lifecycle events
Lines: 21-40
The code reads the children list and three event names, revealEvent, enterEvent and leaveEvent, with the string reader from RenderersCommon. A DisposableEffect keyed on the enter and leave names runs when the composable enters composition: it sends the enter event, then returns an onDispose block that sends the leave event when the composable leaves. A DisposableEffect is Compose's tool for pairing setup with teardown.

duration defaults to 600 milliseconds, delay to 0, animation to fade-up and animate to true. visible is state created with remember and mutableStateOf and starts as the opposite of animate, so with animation off the content is visible at once. A LaunchedEffect keyed on animate runs a coroutine: it waits for the delay with kotlinx.coroutines.delay, flips visible to true, then sends the reveal event. The envelope in each call comes from eventEnvelope.

```mermaid
sequenceDiagram
participant UI as Composable
participant Effect as LaunchedEffect
participant App as onEvent
UI->>App: enterEvent
Effect->>Effect: delay
Effect->>UI: visible true
Effect->>App: revealEvent
```

## Choosing the animation
Lines: 41-55
spec is a tween for floats and offsetSpec a tween for IntOffset, both over the same duration. A when expression on the animation name builds an EnterTransition. fade is fadeIn, scale adds scaleIn from 0.9, slide-left and slide-right combine fadeIn with slideInHorizontally using a lambda that offsets by a quarter of the width, and the default is a vertical slide. The plus operator combines transitions.

AnimatedVisibility shows its content with that transition when visible is true. Inside, a Column tagged with almadarTag and an action id loops over the children and calls RenderChild on each one at full width.

```mermaid
stateDiagram-v2
[*] --> Hidden
Hidden --> Visible : delay passes
Visible --> [*]
```

The registry in CorePatternRegistry routes the animated-reveal name here, and the helpers it uses come from AtomKit.kt and RenderersCommon.kt.
