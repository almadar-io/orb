## What this file is for
Lines: 1-14
This file defines AvlFieldType, the SVG atom that draws a field's type in the Almadar Visual Language as a small shape chosen by the data family of the type. It belongs to the data primitives tier. After the use client directive it imports React, AvlBaseProps, and from core the types FieldTag and FieldType and the function isTypeVariable.

AvlFieldTypeProps extends AvlBaseProps with a required kind of type FieldType, a size and a label. FieldTypeShape is a string literal union of nine shape names: circle, triangle, square, diamond, ring, hexagon, bars, link and variable.

## The shape table
Lines: 15-31
FIELD_TYPE_SHAPES is an exported Record from FieldTag to FieldTypeShape. Because the key type is the core union of every field tag, the compiler requires an entry for each tag, so a new field type added in core breaks this file until it is given a shape. Text types map to circles, number types to triangles, boolean to a square, date and time types to diamonds, enum and union to rings, object-like and reference types to hexagons, array and tuple to bars, and relation to a link.

fieldTypeShape takes a FieldType and returns its shape. It calls isTypeVariable, a type guard from core, and answers the variable shape for an unbound type variable, which has no family. Otherwise it indexes the table. After the guard returns false, the type narrows to a plain tag, so the table index is accepted.

```mermaid
flowchart LR
A[FieldType] --> B[isTypeVariable]
B -->|yes| C[variable shape]
B -->|no| D[FIELD_TYPE_SHAPES]
```

## Drawing a shape
Lines: 32-74
drawShape is a switch over the shape union. Circle, square, ring and the dashed variable shape are single SVG elements. Triangle and diamond are polygons whose points are built in template literals. The hexagon builds six points with Array.from and a mapping callback using cosine and sine, then joins them. The bars shape is a group of three horizontal lines, and the link shape is two overlapping rings. The switch has no default branch: because the union is closed, the compiler checks that every case is handled.

## The component
Lines: 75-107
AvlFieldType destructures its props with defaults, including a size of 5, and renders a group. It draws the shape for the kind and, when a label is given, a small centered text below. The displayName line ends the file.

## How the crate uses it
Lines: 107-107
The AVL entry file exports FIELD_TYPE_SHAPES and the FieldTypeShape type through the atoms index, and entity drawings use AvlFieldType for each field. The FieldTag and FieldType types are defined in core.
