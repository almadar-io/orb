## What this file is for
Lines: 1-24
This file supports element picking for a state machine view. While active, the page outlines the output of the trait under the pointer, and a click picks that trait. Only traits in a pickable list count, the innermost one wins, and anything inside an excluded element, the view itself, behaves as usual. The outlines come from the trait presence registry, which marks a trait's output only while watched.

It imports React hooks with an inline type import, and boxesOf and getTraitPresence from the renderer's core module. InspectedTrait has a trait name and a rect with left, top, width and height. TraitInspectorOptions has the active flag, the pickable names, a ref to the excluded element and two callbacks, onPick and onCancel. MARK is the attribute name data-trait-presence.

## Finding the trait under a target
Lines: 26-35
traitOutputAt takes an event target and a ReadonlySet of pickable names and returns an Element or null. instanceof Element narrows the target. It starts at the nearest marked ancestor, then loops: if that element's trait is in the set it returns it; if not it goes to the parent's nearest marked ancestor. This walks outward, so the innermost pickable trait wins. A while loop ends when the element becomes null.

## Measuring an output
Lines: 37-45
outputRect gets the boxes of an element through boxesOf, takes their bounding rectangles and keeps those with a non-zero width or height. With none it returns null. Otherwise it spreads the mapped lists into Math.min and Math.max to get the union rectangle and returns it in left, top, width and height form. A trait's output can be several DOM boxes, so the union is the outline.

## The hook
Lines: 47-106
The hook keeps the hovered trait in state and the pickable list joined by a null character as an effect key. When inactive it clears the hover and returns undefined. Otherwise it creates a Set of names and calls watch on the registry, keeping the release function.

Several closures are defined: inView checks whether a target is inside the excluded element; show records the current element, reads its mark, measures it and sets the hovered state; onMove shows the trait under a pointer unless it is in the excluded view; swallow cancels pointer and mouse down events outside the view; onClick cancels the click and calls onPick with the trait name; onKey calls onCancel on Escape; onScroll redraws the current outline.

The effect sets the page cursor to crosshair, remembering the old one, and registers listeners on the document and window with the capture flag true, so it sees events first. The cleanup restores the cursor, removes every listener, calls release and clears the hover.

```mermaid
stateDiagram-v2
[*] --> Inactive
Inactive --> Picking : active true
Picking --> Picking : pointer move
Picking --> Inactive : click picks trait
Picking --> Inactive : Escape
```

## Result
Lines: 108-109
The hook returns the hovered trait with its rectangle, which a view draws as an outline. The view that supplies the pick callbacks is defined elsewhere.
