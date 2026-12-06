## What this file is for
Lines: 1-18
This file defines AvlEntity, the SVG atom that draws an entity in the Almadar Visual Language as a circular nucleus with lines radiating out for its fields. It belongs to the structural primitives tier. It starts with the use client directive and imports React, AvlBaseProps from the avl-theme library, and the EntityPersistence type from core.

AvlEntityProps extends AvlBaseProps with an optional radius r, a field count, a persistence value and a label. The EntityPersistence type is defined in core, and here it is used as a key type.

PERSISTENCE_STROKE is a Record keyed by EntityPersistence, mapping persistent to a solid 2.5 pixel stroke and runtime to a dashed 2 pixel stroke. Because the key type is the union itself, the compiler demands an entry for each persistence value, and the stroke look cannot fall out of step with the type.

## Computing the facets
Lines: 19-43
AvlEntity destructures its props with defaults: radius 18, no fields, persistent, and the primary color variable. It picks the stroke style from the table. It then builds the facets using Array.from with a length and a mapping callback, one per field. Each facet is a line from just outside the nucleus, radius plus 2, to radius plus 10, at an angle that divides the circle evenly and starts at the top by subtracting a quarter turn. The coordinates use cosine and sine. With a count of zero the array is empty. The callback ignores its first parameter with an underscore name and uses only the index.

## What it draws
Lines: 44-94
The output is a group with a nucleus fill circle at 15 percent opacity, a border circle with the persistence stroke, one line per facet from map with the index as key, and an optional label under the nucleus. The label is placed lower when facets exist to avoid overlapping them, and the comment says it sits below to avoid clipping inside small circles.

```mermaid
flowchart LR
A[fieldCount] --> B[Facet angles]
C[persistence] --> D[Stroke style]
B --> E[Entity drawing]
D --> E
```

## How the crate uses it
Lines: 94-94
The atoms index re-exports it, and the orbital unit molecules draw it at the center of an orbital. It keeps no state.
