## What this file is for
Lines: 1-59
This file defines AnimatedReveal, a core atom that wraps content and fades or slides it into view when a trigger fires. The trigger can be scrolling into view, hovering, or a manual flag. It uses hooks for reduced motion and the event bus, a logger from @almadar/logger, and the cn class helper.

RevealTrigger and RevealAnimation are unions of literal strings. AnimatedRevealProps extends the div attributes minus children and the A11yProps keys, plus A11yProps. The fields are trigger, animation, duration (default 600), delay, threshold (how much must be visible, default 0.15), three event props revealEvent, enterEvent and leaveEvent typed EventKey, once, animate for the manual trigger, easing and children. The children type is a union of a React node or a function that receives the animated flag, called a render prop. JSDoc notification tags mark the events as announcements, not state changes.

```mermaid
stateDiagram-v2
[*] --> Hidden
Hidden --> Revealed : seen enough
Revealed --> Hidden : leaves view if not once
Hidden --> Revealed : hover or manual
```

## Thresholds and style tables
Lines: 61-87
revealThresholds builds a list of 20 steps from zero up to the threshold and appends the threshold itself. An IntersectionObserver reports a change only when the visible ratio crosses one of its thresholds, so a dense list lets a section taller than the viewport report as it scrolls in.

initialStyles and animatedStyles are two Records keyed by the animation union, each giving CSS properties: for example fade-up starts at zero opacity and 24 pixels down, and ends at full opacity and no offset. Since the table is a Record over the union, every animation name must be present.

## State and the scroll observer
Lines: 89-184
The component is built with forwardRef and destructures its props with defaults. State holds whether it is animated. Refs hold whether the reveal event was emitted, the DOM node, whether it has animated, and whether it is in view. useId gives an id for logs. A callback ref merges the forwarded ref with the internal one.

The first effect runs only for the scroll trigger. It builds an IntersectionObserver. In its callback it first emits the enter or leave event when the intersection changed, through the event bus under UI: and the event name. Then it decides whether enough was seen: either the visible ratio reaches the threshold, or for an element taller than the viewport, the visible height reaches that fraction of the viewport height. The rootBounds value can be null, so it checks that first.

When enough was seen it emits revealEvent once, unless reduced motion is on, regardless of the once option, and then sets the animated state unless it already ran and once is true. When the element leaves and once is false it resets the state. The logger calls pass a function that builds the data lazily, so the cost is paid only when debug logging is on. The cleanup disconnects the observer. Its dependency list names everything it reads.

## Other triggers
Lines: 186-207
A second effect observes the element with a 200 pixel margin and writes a data-on-screen attribute straight to the DOM. The comment says off-screen bands pause their CSS animations, and writing to the DOM avoids re-rendering on scroll. The effect guards against environments without IntersectionObserver.

The hover trigger defines mouse enter and leave handlers only when the trigger is hover, otherwise undefined. The manual trigger syncs the state from the animate prop in an effect.

```mermaid
flowchart LR
A[trigger] --> B[visible state]
B --> C[style table]
C --> D[wrapper Box]
```

## Rendering
Lines: 209-236
active is true when animated or when reduced motion is on, so users who prefer less motion see the final state at once. The style picks the animated or initial CSS, sets willChange to auto after the reveal, because the comment says keeping the hint would hold a huge GPU layer, and sets transition properties with zero duration under reduced motion. The user's own style comes last and can override. Children are called with the active flag when they are a function. The file ends with a displayName.

## How the crate uses it
Lines: 236-236
The event props connect a reveal to a .lolo program through the event bus. Other atoms such as AnimatedGraphic, in this folder, can be driven by the same trigger. The hooks and the bus are defined elsewhere.
