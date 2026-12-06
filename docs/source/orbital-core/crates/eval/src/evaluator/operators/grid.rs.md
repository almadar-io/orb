## What this file is for
Lines: 1-15
This file implements the grid and tilemap operators whose names start with grid. Cells are points with integer coordinates, and the header stresses that cell arrays are returned in an exact deterministic order, because parity between hosts depends on it. All operators are pure.

It imports make_vec, read_fields, whole and POINT from the sibling vector module, which is defined elsewhere. The small helper cell builds a point value from two floats using make_vec with a zero z and no z flag.

## Coordinate conversions
Lines: 16-80
Every operator is a unit struct implementing StrictOperator and uses a local const OP for its name. GridToWorldOp reads a cell with read_fields, which returns a fixed size array that the let pattern destructures, and maps the cell centre to world coordinates by adding one half and multiplying by the size. GridFromWorldOp divides and floors, and returns an InvalidArgument error when the cell size is zero. The conversion from a string error to the crate error uses the into method.

GridIsoToScreenOp and GridScreenToIsoOp convert between grid cells and isometric screen positions with the usual half tile formulas, and the inverse refuses a zero tile width or height before dividing.

```mermaid
flowchart LR
A[to world] --> B[from world]
C[iso to screen] --> D[screen to iso]
```

## Distances and neighbours
Lines: 81-134
GridDistanceOp is Chebyshev distance, the larger of the two absolute differences, and GridManhattanDistanceOp is the sum. GridNeighborsOp returns the four orthogonal neighbours in the fixed order north, east, south, west, and optionally four diagonals in the order north east, south east, south west, north west. The optional flag is read with the boolean method, which fails with a type error for null. The fixed order is the determinism the header promises, and the result is built as a vector of values and wrapped in Value::array.

## Radius, line and bounds
Lines: 135-210
GridCellsInRadiusOp scans a square of integer offsets row by row, with plain while loops, and keeps cells whose squared distance is within the squared radius, so the order is rows from top to bottom and columns left to right.

GridLineOp is Bresenham's line algorithm. The whole helper from the vector module checks that each coordinate is a whole number. It then keeps an error term and steps x and y in a loop until the end cell is reached, pushing each cell. Using signed integers makes the negative step and the minus sign on dy straightforward. GridInBoundsOp checks that a cell lies from zero up to but not including the width and height.

## Tests and how the crate uses the file
Lines: 211-238
The test checks a world to cell conversion, that a zero cell size or tile width gives an error naming it, that a null cell names the argument, that a missing y field is reported, that a null diagonal flag is a boolean type error, and that a fractional line endpoint is refused as not whole.

The operator registry, defined elsewhere in the operators module, exposes these structs under their grid names. The vector module supplies the shared reading helpers.
