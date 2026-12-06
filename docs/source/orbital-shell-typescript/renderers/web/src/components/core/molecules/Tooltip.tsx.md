## What this file is for
Lines: 1-54

This file defines Tooltip, a small floating label that appears when a trigger element is hovered, focused or tapped. It sits in the web renderer's molecules folder and uses the Typography atom, the useTapReveal hook from the shared core and the ThemedPortal from lib. It is a simpler sibling of Popover: it never takes focus and ignores pointer events.

TooltipPosition is a union of four sides. TooltipProps extends A11yProps and has the content node, the trigger children, a position, a show delay, a hide delay, an arrow flag and className. TRIGGER_GAP is eight pixels.

TriggerProps is a private interface listing the handlers and ARIA attribute that the component adds to a trigger: mouse enter and leave, focus and blur, pointer down and aria-describedby. arrowClasses is a Record keyed by position holding the border classes that draw a triangle.

## Positioning
Lines: 55-91

computeTooltipStyle is a pure function that takes a position and a DOMRect and returns a React.CSSProperties object with left, top and a transform. It is a switch with a case for each side. The comment explains that the gap and centering are baked into left, top and transform so the panel needs no positioning classes, because on a fixed element those classes resolve against the viewport and would pull the tooltip away from its trigger. The top case shares a branch with default, using fall-through, so any unknown value behaves like top.

## Timers and state
Lines: 92-166

Tooltip defaults to top position, a 200 millisecond show delay and no hide delay. It gets an id from useId, which is used to link the trigger and tooltip with aria-describedby. State holds the visibility and the trigger rectangle. Refs hold the trigger element, the tooltip element and two timeout handles, typed NodeJS.Timeout.

updatePosition reads the trigger's bounding rectangle. handleMouseEnter cancels a pending hide, updates the position and schedules the show after the delay. handleMouseLeave cancels a pending show and schedules the hide.

Touch screens have no hover. useTapReveal takes the same show and hide functions, so a tap reveals the tooltip and a tap outside dismisses it, using the refs to know what counts as outside, and returns trigger props that include a pointer down handler.

A layout effect updates the position when the tooltip becomes visible. An effect adds a keydown listener on the document while visible, so Escape hides it and cancels a pending show, with cleanup. A final effect clears both timers on unmount.

```mermaid
stateDiagram-v2
[*] --> showTimeoutRef : handleMouseEnter
showTimeoutRef --> isVisible : delay passes
isVisible --> hideTimeoutRef : handleMouseLeave
hideTimeoutRef --> [*] : hideDelay passes
```

## Cloning the trigger
Lines: 167-192

Children that are not valid elements are wrapped in a span, using React.isValidElement as the test. The element is cast to a ReactElement with TriggerProps so its handlers can be read. The comment says the trigger keeps its own ref and handlers while the tooltip's run alongside.

The code reads the child's existing ref from either its props or the element itself, depending on the React version. setTriggerRef is a callback ref that stores the element in the component's own ref and then forwards it to the child's ref, whether the child's ref is a function or an object with a current field. The cast to MutableRefObject lets the code assign current.

React.cloneElement adds the new ref, an aria-describedby that combines the child's existing value with the tooltip id only while visible, and wrappers for each handler that call the child's own handler first and then the tooltip's. The whole props object is cast, since clone props are loosely typed.

```mermaid
flowchart LR
A[triggerElement] --> B[trigger]
C[setTriggerRef] --> B
D[triggerProps] --> B
```

## Rendering and the crate
Lines: 193-242

tooltipContent exists only while visible and a rectangle is known. It is a fixed div with role tooltip, the id, the passthrough attributes, pointer events disabled, and the computed style. String content is wrapped in Typography and other content is rendered directly. An arrow div is added when requested.

The result is a fragment with the trigger and the tooltip. When a window exists, the tooltip goes through ThemedPortal, so a transformed ancestor cannot change the containing block of the fixed element, as in Popover. Otherwise it is returned directly, for server rendering.

Tooltip is exported by name with a displayName. Callers are defined elsewhere.
