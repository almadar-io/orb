## What this file is for
Lines: 1-50
Presence is the single mechanism for enter and exit animation in this renderer. The header explains the problem: React removes a child at once, so an exit animation needs a wrapper that keeps the child mounted a little longer. The file exports a hook, usePresence, and a thin component, Presence.

PresenceAnimation is a union of eight names such as modal, overlay and toast, mapped to Tailwind utilities named animate, the name, and in or out. SAFE_EXIT_MS is a fallback timeout of one second, in case the animation end event never fires, for example in a hidden tab.

A module-level variable, motionEnabledCache, holds a boolean or null. isMotionEnabled returns true when there is no document, which makes it safe on a server. Otherwise it reads the CSS custom property for motion from the root element once and caches whether it is off. Module-level state like this is shared across all callers.

## Types
Lines: 52-73
UsePresenceOptions has the animation, an animate flag and an onExited callback. PresenceResult has mounted, exiting, a className and an onAnimationEnd handler. Returning an object of named parts lets callers spread what they need onto their own element without an extra wrapper.

## The usePresence hook
Lines: 75-148
The hook holds mounted and exiting in state. Refs hold the previous show value, the latest onExited callback, and a safety timer. Assigning the callback into a ref on every render means a later callback is seen without re-running effects, a common way to avoid stale closures.

clearSafe and finishExit are memoized with useCallback. finishExit clears the timer, resets both states and calls the callback.

A useLayoutEffect, which runs before the browser paints, compares show with its previous value. On a rising edge it mounts. On a falling edge it either starts the exit and the safety timer, or, when motion is off, unmounts at once. The comment explains why layout effect is needed: with an ordinary effect, the first render of a transition would return null and the element would vanish without animating. A second effect returns a cleanup that clears the timer.

The class is empty when disabled, otherwise in or out chosen from show, not from exiting. The comments explain that basing it on show avoids a one-frame flicker. onAnimationEnd ignores events from children and finishes the exit.

```mermaid
stateDiagram-v2
[*] --> Mounted
Mounted --> Exiting : show false
Exiting --> Unmounted : animation end
Unmounted --> Mounted : show true
```

## The Presence component
Lines: 150-172
PresenceProps combines the options, A11yProps, show, className and children. Presence calls usePresence with the leftover props and returns null when not mounted. Otherwise it renders a div with the animation class and handler. Overlay in the same folder calls the hook directly, as do other animated surfaces, according to the header comment.
