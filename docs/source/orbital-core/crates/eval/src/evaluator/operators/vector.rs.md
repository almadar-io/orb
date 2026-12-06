## What this file is for
Lines: 1-29

This file holds the vec/* operators for game math: add, subtract, scale, dot, cross, length, normalize, distance, lerp, angle, rotate and clamp length. The header says vectors are Value objects with x and y, or x, y and z. The result has a z only if the first vector argument had one, and a missing z reads as zero. Bad operands become typed errors that name the operator and argument. Degenerate math, such as normalising a zero vector, still answers the zero vector.

Four public constants, POINT, RECT, CIRCLE and SEGMENT, are fixed size arrays of field names, with the length in the type. Vector is a Copy struct with x, y, z and has_z. Deriving Clone and Copy lets small values be passed around by value without ownership problems.

```mermaid
flowchart LR
A[read_fields] --> B[read_vector]
B --> C[Vector]
C --> D[vec operators]
D --> E[make_vec]
```

## Reading operands
Lines: 31-109

field_number turns a Value into f64 or a TypeMismatch error that names the field, operator and argument. operand_object returns a borrowed ValueMap, with a lifetime a that ties the result to the input value.

read_fields is generic over a const N, a const generic: the number of fields is a compile time constant, so the output is an array of N floats, not a Vec. It zips the mutable iterator over the output array with the field names, so each slot is written through a mutable reference. Missing fields yield an InvalidArgument error. read_vector reads x and y with POINT and then looks for an optional z; a z that is present but not a number is an error. eval_vector and eval_fields evaluate an SExpression first and then read it, and the question mark operator converts EvalError into OrbitalError through a From conversion.

## Helpers
Lines: 111-135

whole checks that a grid coordinate is finite with no fraction and converts it to i64. make_vec builds a Value object, inserting z only when asked. dot3 is the three component dot product.

## The operators
Lines: 137-329

Each operator is a unit struct implementing StrictOperator. require_arity checks the count, and read_vector reads each operand with names a and b for error text. VecAddOp, VecSubOp and VecScaleOp use the first operand's has_z for the result. VecCrossOp returns a vector if either has z and a scalar, the 2D cross product, otherwise. VecLengthOp and VecLengthSqOp use dot3. VecNormalizeOp returns the zero vector for zero length. VecDistanceOp and VecDistanceSqOp compute differences. VecLerpOp defines a closure, lerp, that captures t. VecAngleOp uses atan2 for one argument and an acos of the clamped cosine for two, using libm so results are the same on every target. VecRotateOp rotates in the plane, and VecClampLengthOp scales down a vector longer than the maximum.

```mermaid
sequenceDiagram
participant E as Evaluator
participant O as VecAddOp
participant R as read_vector
E->>O: apply args
O->>R: read operand a
R->>O: Vector
O->>E: make_vec result
```

## Tests and crate use
Lines: 331-368

The tests evaluate JSON s-expressions, check results and check that error messages name the argument and field. The rest of the crate registers the Op structs in the operator table, defined elsewhere, and other game operator files, such as those for rectangles and grids, can reuse the public constants and the read_fields, eval_fields, whole and make_vec helpers.
