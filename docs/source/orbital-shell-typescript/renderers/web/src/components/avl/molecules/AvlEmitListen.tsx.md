## What this file is for
Lines: 1-32

This file defines AvlEmitListen, an SVG picture of two orbitals joined by a dashed wire: one emits an event and the other listens. It sits in the avl molecules folder of the web renderer and builds the picture from three atoms: AvlOrbital, AvlEntity and AvlEffect.

AvlEmitListenProps has an emitter and a listener, each an inline object type with a name and an optional field count, an optional eventName, a className, a color and an animated flag. A module counter avlElId and React.useMemo with no dependencies make a pair of unique ids once per instance, one for the arrow marker and one for the gradient. The color default is the primary theme variable and animated defaults to false.

## Definitions
Lines: 33-62

Constants fix the geometry: the left orbital at x 180, the right at x 420, both at y 200, with radius 80. The svg uses a view box of 600 by 400. Its defs hold an arrowhead marker and a horizontal gradient that fades from half to a fifth opacity. When animated is true a style element adds a keyframes rule called avl-el-dash that shifts the dash offset, which makes the dashes appear to flow.

```mermaid
flowchart LR
A[Emitter orbital] -->|event wire| B[Listener orbital]
C[Emit icon] --> B
D[Event label] --> B
```

## Orbitals, wire and labels
Lines: 64-127

Each side is an AvlOrbital with a label and an AvlEntity in its center whose fieldCount uses the nullish operator to fall back to three when no number is given.

The wire is a straight path from just outside the left orbital to just outside the right one, stroked with the gradient, dashed with six and four, ended by the marker, and given a CSS animation inline only when animated. The conditional style value is undefined otherwise, so React leaves the style out.

If eventName is set, bold text with a tilde in front sits above the wire at the center. An AvlEffect with effectType emit is drawn above that label as an icon. Under the wire, a faint run of tilde characters with letter spacing hints at a signal. The last line sets displayName.

## How the crate uses it
Lines: 126-126

The file exports the component and its props type. Which screens use it, for example to explain cross orbital events, is defined elsewhere.
