## What this file is for
Lines: 1-33
useTapReveal adds a touch fallback to hover-only reveals such as tooltips, hover popovers and submenus. On touch there is no hover, so these would be unreachable. The comment explains the rule: on a touch or pen tap the surface reveals and fires the same event the hover path fires, and a tap outside dismisses it. Mouse input is ignored, so desktop behavior does not change.

TapRevealOptions has onReveal, onDismiss, refs and enabled. The refs field is a ReadonlyArray of RefObject, the elements counted as inside for outside-tap detection. The comment notes the surface may be portaled, so it need not be a DOM child of the trigger. TapRevealResult has the revealed flag, triggerProps with an onPointerDown handler, and reveal and dismiss functions.

## State and callbacks
Lines: 35-65
useTapReveal takes options defaulting to an empty object. State holds revealed. Two refs hold the latest onReveal and onDismiss, reassigned on every render, so the memoized callbacks always call the newest functions.

reveal and dismiss both use the functional form of setRevealed. Inside it they read the previous value, call the matching callback only when the state actually changes, and return the new value. This avoids firing a callback twice for a repeated call.

onPointerDown ignores events when disabled and pointer events of type mouse. Otherwise it toggles: it dismisses when already revealed and reveals when not.

## Outside tap detection
Lines: 67-85
An effect runs only while revealed and when document exists. It defines onDocDown, which checks that the event target is a Node with instanceof, then uses some over the refs, with a default of an empty array, to see whether any ref's element contains the target. If none does, it dismisses.

The listener is added inside a zero millisecond setTimeout, because the tap that revealed the surface is still in flight and would otherwise dismiss it at once. The cleanup clears the timer and removes the listener. The hook returns the flag, the trigger props, and both functions.

```mermaid
stateDiagram-v2
[*] --> Hidden
Hidden --> Revealed : touch tap on trigger
Revealed --> Hidden : tap again
Revealed --> Hidden : tap outside refs
```

LawReferenceTooltip in the atoms folder uses this hook, and TextHighlight emits its hover event on a touch tap in a similar way.
