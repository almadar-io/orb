## What this file is for
Lines: 1-35
This module makes a row that changes place glide from where it was to where it is now, in the FLIP style: first, last, invert, play. The header says one scope remembers each row's last position in its container by id. A data grid opens a scope that its nested lists share, so a card that leaves one column and mounts in another glides across. The effect is off when the theme sets motion off or the operating system asks for reduced motion, and timing comes from theme tokens for the slow duration and the emphasized easing.

It imports React context and hooks, and layoutScale and motionTiming from the renderer core. Point is an x and y pair. Flight describes a glide in flight: a Web Animations API Animation, the destination and an offset. ItemMoveScope holds an id and four Maps: last positions, flights, heights and resizes, each keyed by row id.

## Scopes
Lines: 35-47
ItemMoveScopeContext is a React context holding a scope or null, and its Provider is exported. useNewItemMoveScope creates a scope. It calls useId for a stable id and keeps each Map in a useRef, reading the current property right away so the same Map survives every render. The result is a new small object each call that points at the same Maps.

## Measuring and easing
Lines: 48-86
inFlight returns where a running glide currently shows its row, or undefined when it landed. It reads the animation's computed timing progress, and interpolates from the offset back to the destination. near compares two points within half a pixel. Resize is a height ease in flight.

easeHeight handles a row whose own height changed. It finds a running ease, measures the shown height, cancels the running animation, measures the new height, and decides whether to resume. It animates height between the old and new values with element.animate and sets the clip overflow. When the target is the same as before, the animation resumes where it was, using the saved current time. The Web Animations API is used instead of CSS transitions so the code can read progress and cancel mid-flight.

## Gliding moved rows
Lines: 87-123
glideMoved finds the container by its data attribute and the rows by scope and key. It takes the timing tokens, the container origin and the layout scale. For each row it eases height first, then works out the row's current place relative to the container, correcting by the translate of a glide still running on the element. If a glide in flight already ends at that place, it records the place and lets the glide finish. Otherwise it cancels any earlier flight, and unless the timing is off, there is no earlier place, or nothing moved, it cancels the row's entrance animations, since the glide replaces the entrance, and animates a transform from the offset back to none. It records the new flight.

```mermaid
stateDiagram-v2
[*] --> AtRest
AtRest --> Gliding : place changed
Gliding --> AtRest : landed
Gliding --> Gliding : destination changed
```

## The hook
Lines: 124-141
ItemMoveAttrs has two optional attribute values: row and root. useItemMoves takes an enabled flag, reads a parent scope from context, creates its own scope, and uses the parent's when there is one. A layout effect without a dependency list runs after every render and calls glideMoved when enabled. It returns the row attribute, and the root attribute only when the component owns its scope, since positions are measured against that root so that the whole list moving on the page is not a move.

Data grid and list components in the renderer, defined elsewhere, call useItemMoves and spread the returned attributes.
