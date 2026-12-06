## What this file is for
Lines: 1-26
This file defines ConfettiEffect, an atom in the web renderer's core atoms folder. It paints a short burst of particles when a boolean trigger flips from false to true. It is a client component, marked by the use client directive at the top, and it is pure presentation: it holds no runtime logic of its own.

The imports show what it leans on. Box is the layout primitive, cn joins class names, usePrefersReducedMotion reads the user's motion setting, and the particle data and keyframes come from the sibling fx module. A11yProps comes from the core package and is a type-only import.

ConfettiEffectProps extends A11yProps, an interface that carries accessibility attributes. Extending an interface means the new one gains every field of the parent. The own fields are trigger, duration, particleCount and className.

```mermaid
flowchart LR
A[trigger prop] --> B[useEffect]
B --> C[createConfettiParticles]
C --> D[particles state]
D --> E[Box render]
```

## State, refs and the effect
Lines: 28-58
ConfettiEffect is a typed function component, React.FC of its props, with defaults of 2000 milliseconds and 30 particles supplied by destructuring defaults. The rest object collects every other prop so it can be passed on later.

Three hooks hold its state. useState keeps the current list of ConfettiParticle values. A ref called previousTriggerRef remembers the last value of trigger, and a second ref, burstRef, counts bursts. A ref is a mutable box that survives re-renders without causing one when it changes.

The useEffect body detects a rising edge: it computes whether the previous trigger was false, stores the new value, and only spawns particles when trigger is true, the previous value was false, and reduced motion is off. It then builds particles with a burst-specific id prefix and schedules a window.setTimeout to clear them after the duration. The effect returns a cleanup closure that cancels the timer, which is how React effects release resources. The other branch returns undefined explicitly, because the effect callback must return either a cleanup function or nothing.

## Rendering the particles
Lines: 60-103
When the particle list is empty the component returns null, so it costs nothing in the tree. Otherwise it renders an absolutely positioned Box that covers its parent, ignores pointer events and is hidden from assistive technology with aria-hidden. The domPassthrough helper, defined elsewhere, filters the leftover props down to those safe to put on a DOM node.

Each particle becomes a small Box. The component converts the angle to radians and computes a horizontal and vertical offset with cosine and sine, lifting the vertical one by twenty pixels. Those offsets and the rotation are fed to the CSS animation as custom properties. Because TypeScript's CSSProperties type does not know about names that start with two dashes, the style object is cast to an intersection with a Record whose keys are template literal types of the form dash dash string.

A style element at the end injects CONFETTI_BURST_KEYFRAMES, a string defined in fx. The displayName assignment gives the component a readable name in developer tools.

## How the rest of the crate uses it
Lines: 103-103
Other components render ConfettiEffect with a trigger flag, for example to celebrate a completed action. All particle math and the keyframes live in fx, so this file stays a thin wrapper. Which other files import it is not visible from this file.
