## What this file is for
Lines: 1-58

This file defines StarRating, a row of stars that either shows a rating or lets the user choose one, with whole or half star precision. It sits in the web renderer's molecules folder and uses the Icon atom, the event bus and translation.

useSafeEventBus wraps useEventBus in a try and catch and falls back to an object with no-op methods, so the component works without an event bus provider.

StarRatingSize and StarRatingPrecision are string unions. StarRatingProps extends two things: the standard ARIA attributes, with the keys that A11yProps already defines removed through Omit, and A11yProps itself. The doc tags at-accessibleName, at-role, at-tokens and at-motion are metadata for tooling outside this file. The props are value, max, readOnly, precision, size, an action event typed EventEmit with a numeric value, an actionPayload tagged for tooling, an onChange callback, className and label. sizeStyles is a Record keyed by size with a star class and a gap class.

## State and handlers
Lines: 59-119

The component destructures defaults: value zero, max five, full precision and medium size. A hoverValue state holds a number or null. displayValue uses the nullish operator, so the hover preview wins over the stored value when it exists.

emitChange is a useCallback that calls onChange and emits UI: plus the action name with the extra payload spread and the new value last. handleStarClick computes a new value from the star index: a click on the left half of a star under half precision gives the index plus one half, otherwise index plus one. Indexes are zero based, which is why one is added. handleStarHover computes the same value and stores it as a preview. Both return at once in read-only mode.

handleKeyDown gives the control keyboard access, as a slider needs. Arrow right and up add a step, arrow left and down subtract one, home sets zero and end sets the maximum. Math.min and Math.max clamp the result, and preventDefault stops the page from scrolling.

```mermaid
flowchart LR
A[handleStarClick] --> C[emitChange]
B[handleKeyDown] --> C
C --> D[onChange]
C --> E[eventBus]
```

## Rendering
Lines: 120-201

The root div changes its ARIA role with the mode: img when read-only, slider otherwise. The slider attributes, the min, max, current value and text, are set only when interactive, using ternaries that give undefined, which React omits. The aria-label falls back from the passed attribute to the label and then to a translated text with the value and maximum. tabIndex is zero only when interactive. A pointer leave handler clears the hover preview.

The stars come from Array.from with a length of max. For each index it computes a fill level between zero and one with Math.max and Math.min, and from it whether the star is full or half. Each star is a span that is hidden from assistive technology, since the root carries the semantics, with a click handler and a pointer move handler that decides from clientX against the rectangle which half the pointer is on. Pointer events cover mouse, touch and pen with one code path.

A star is drawn as an empty muted icon with a filled icon laid over it when full or half. The half star clips the overlay with a clip-path inset of fifty percent on the right. Under half precision, an extra invisible span covers the left half and handles clicks there, stopping propagation so the outer click does not also fire.

The component is exported by name with a displayName. The pages that use it are defined elsewhere.

```mermaid
stateDiagram-v2
[*] --> hoverValue : onPointerMove
hoverValue --> [*] : onPointerLeave
hoverValue --> [*] : emitChange
```
