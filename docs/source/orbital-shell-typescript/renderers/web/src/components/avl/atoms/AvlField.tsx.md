## What this file is for
Lines: 1-12
This file defines AvlField, the SVG atom that draws one field of an entity in the Almadar Visual Language as a short line with a dot at its end, radiating from the entity. It belongs to the data primitives tier. It starts with the use client directive and imports React and AvlBaseProps from the avl-theme library.

AvlFieldProps extends AvlBaseProps with an angle in radians from the entity center, a length, a required flag and a label. The doc comment on the angle names its meaning.

## The geometry
Lines: 13-27
AvlField destructures its props with defaults: position zero, angle zero, length 30, required true, the primary color variable and opacity 1. It computes the far end of the line from the origin with trigonometry: x plus length times cosine of the angle, and y plus length times sine. This is the standard way to turn a polar direction into Cartesian coordinates.

## What it draws
Lines: 28-59
The output is a group. The line runs from the origin to the far end, with a 1.5 pixel stroke. The dash pattern is set to undefined when the field is required, which means a solid line, and to a short dash when it is optional. Passing undefined to an SVG attribute omits it. A small circle at the far end at 60 percent opacity is the end dot.

A label, when present, is placed just past the dot along the same direction, six units further out. The textAnchor is start when the cosine is nonnegative, so text on the right grows rightward, and end when it points left, so text on the left grows leftward and never overlaps the line. The dominantBaseline central centers it vertically. The displayName line ends the file.

```mermaid
flowchart LR
A[angle and length] --> B[End point]
B --> C[Line]
B --> D[End dot]
B --> E[Label anchor]
```

## How the crate uses it
Lines: 59-59
The atoms index re-exports it. Entity and orbital unit molecules draw fields around an entity circle with it. It has no state.
