## What this file is for
Lines: 1-12
This file defines the geometry and collision operators whose names start with geo. The header fixes the shapes: a rect is x, y, w and h with a top left origin, a circle is x, y and r, a point is x and y, and a segment is x1, y1, x2 and y2. Overlap and containment answer booleans, and everything is pure.

The imports pull the shape descriptors RECT, CIRCLE, POINT and SEGMENT and the helpers read_fields, read_vector and make_vec from the sibling vector module, which is defined elsewhere. A cfg gated import brings the std prelude in when the std feature is off.

## Overlap and containment operators
Lines: 13-78
Every operator is a unit struct implementing StrictOperator, so it receives already evaluated argument references. Each starts with a local const OP naming the operator, a constant defined inside the method so the name is used for arity checks and error messages without a repeated string.

The key idea is destructuring an array. read_fields returns a fixed size array of f64, and a let pattern such as let [ax, ay, aw, ah] splits it into four named variables. The array length is part of the type, so the compiler ensures the pattern matches the descriptor. GeoAabbOverlapOp compares edges of two rects. GeoCircleOverlapOp compares the distance between centres with the sum of radii. GeoRectCircleOverlapOp clamps the circle centre into the rect with the f64 clamp method, then compares the squared distance to the squared radius, avoiding a square root. GeoPointInRectOp and GeoPointInCircleOp are simple comparisons.

```mermaid
flowchart LR
A[read fields] --> B[aabb overlap]
A --> C[circle overlap]
A --> D[rect circle overlap]
A --> E[point tests]
```

## Reflection and segment intersection
Lines: 79-116
GeoReflectOp reads two vectors with read_vector, computes the dot product, and returns v minus two times dot times n, using make_vec and keeping the has_z flag so a two dimensional input stays two dimensional.

GeoSegmentIntersectOp solves the line intersection with the standard determinant formula. A zero denominator means the segments are parallel, so the answer is Null. Otherwise it computes the parameters t and u and checks both with a range containment test, written (0.0..=1.0).contains(&t). If both lie in range it returns the intersection point as a vector, else Null.

```mermaid
sequenceDiagram
participant Op as GeoSegmentIntersectOp
participant R as read fields
Op->>R: segment a
R-->>Op: four numbers
Op->>R: segment b
R-->>Op: four numbers
Op->>Op: denominator and t u
```

## Tests and how the crate uses the file
Lines: 117-159
The test helper eval parses a JSON string into an SExpression and evaluates it, and error_text formats the error with Debug. The single test checks a point in a rect, the intersection of two diagonal segments, and that bad operands give errors naming the argument or missing field, which comes from read_fields.

The operator registry in the parent module, defined elsewhere, exposes these structs under their geo names, and the vector and grid modules share the same helpers.
