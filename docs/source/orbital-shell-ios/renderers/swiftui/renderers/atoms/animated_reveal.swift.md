## What this file is for
Lines: 1-13
This file renders the animated-reveal pattern, a wrapper that fades or slides its children into view. It belongs to the atoms tier of the iOS SwiftUI renderers. The struct AnimatedRevealAtomView holds props and onEvent, reads the theme and the reduce motion setting from the environment, and keeps two State flags: shown and emitted.

The emitted flag makes sure the reveal event fires only once. State values survive redraws, which is how a view struct, normally rebuilt often, keeps memory.

## Choosing when and how to animate
Lines: 14-37
The body reads the trigger prop, defaulting to scroll, and the animation prop, defaulting to fade-up. The flag active is true once shown, when reduce motion is on, when the animation is none, or when the trigger is manual and the animate prop is true.

The offset is computed with an immediately called closure, written as a block followed by empty parentheses. Inside, a switch on the animation name returns a CGSize: down for fade-up, up for fade-down, sideways for fade-left and fade-right, and half the distance for scale-up. The default is zero. The distance comes from the theme's space6 value. A switch over strings needs a default arm, since strings are not a closed set.

The content is a VStack holding AtomChildren, a helper defined elsewhere that renders the children prop. Modifiers apply opacity 0 or 1, an offset while inactive, a scale of 0.92 for the scale kinds while inactive, and an ease-out animation whose duration and delay come from props in milliseconds, switched off under reduce motion.

```mermaid
stateDiagram-v2
[*] --> Hidden
Hidden --> Revealed : onAppear scroll
Revealed --> Hidden : onDisappear when once is false
```

## Events and triggers
Lines: 38-54
onAppear runs only for the scroll trigger, by a guard statement that returns early otherwise. It sends the enterEvent if one is named, with the envelope from eventEnvelope. If a revealEvent is named, motion is allowed and nothing was emitted yet, it sets emitted and sends it. Then it sets shown.

onDisappear sends the leaveEvent and, unless the once prop (default true) is set, hides the view again so it can replay. A tap toggles shown when the trigger is hover. Finally the atomAction modifier, defined elsewhere, tags the view with the reveal event for the verifier.

```mermaid
sequenceDiagram
participant View
participant Host as onEvent
View->>Host: enterEvent
View->>Host: revealEvent
View->>Host: leaveEvent
```

## The renderer
Lines: 57-64
AnimatedRevealRenderer wraps the atom in AnyView and is what CorePatternRegistry stores under animated-reveal. The modifier parameter is ignored.
