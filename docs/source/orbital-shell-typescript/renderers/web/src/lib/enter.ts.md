## What this file is for
Lines: 1-25
This file is the one mechanism behind a render-ui node's enter animation and a slot's theme-default entry. The header says it is pure CSS: the classes name keyframes whose shape, timing and default are theme tokens defined in the base theme stylesheet. Both execution paths call these helpers, the runtime renderer per node and the compiled emitter's generated JSX, so the two never diverge. Entry is off when the theme sets motion enable to off, and the operating system's reduced-motion setting collapses the keyframes.

It imports React hooks and the RefObject type, ENTER_ANIMATIONS, ENTER_DELAY_STEPS and EnterAnimation from core, and isMotionEnabled from the renderer core. ENTER_SLOT_CLASS is the class that plays the theme's default keyframe on a slot's content box.

## Class names
Lines: 18-40
asEnterAnimation narrows a string to the entry vocabulary by calling find over the ENTER_ANIMATIONS list; find returns the matching element typed as the union, or undefined, so no cast is needed. MAX_ENTER_DELAY is the length of the delay steps list.

enterClassName returns undefined for an unset enter, for none, or when motion is disabled. Otherwise it builds a base class name from the animation. If a delay step is given and is an integer from one to the maximum, it adds a second class for that step; any other delay value is ignored. slotPlaysDefaultEnter is true when the root node declares no entry of its own and motion is enabled.

```mermaid
flowchart LR
A[enter and enterDelay] --> B[enterClassName]
C[isMotionEnabled] --> B
B --> D[class string or undefined]
```

## Restarting the entry
Lines: 41-58
useSlotEnterRestart is a custom React hook taking a ref to an element, a content key and an active flag. It keeps the last key in a useRef, which survives renders without causing one. In a layout effect, run before paint, it does nothing if the key is unchanged. Otherwise it stores the key, and if the element exists and the hook is active, it removes the slot class, reads offsetWidth to force the browser to recompute layout, and adds the class back, which restarts the CSS animation. The comment says a data refresh of the same content keeps the same key and does not replay.

```mermaid
stateDiagram-v2
[*] --> Same
Same --> Same : key unchanged
Same --> Restarted : key changed
Restarted --> Same : class re-added
```

The slot renderer and the compiled shell's generated code, defined elsewhere, import these helpers.
