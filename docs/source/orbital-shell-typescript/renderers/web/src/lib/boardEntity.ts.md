## What this file is for
Lines: 1-28
This file holds small coercion helpers for reading entity row data inside game boards. The header says the single entity type is core's EntityRow, an object with an optional id and any other keys holding field values or undefined. Boards read deeply nested, weakly typed fields from it, and these helpers narrow scalars, arrays and small position objects without bringing back private entity interfaces. They are value coercers, not entity types.

It imports the EntityRow and FieldValue types from core. Vec2 is an interface with x and y numbers. TeamUnitTraits is a display shape for unit-like rows, with a name, a current state, a list of states and an optional cooldown, which the comment calls a UI value DTO.

## Choosing the board row
Lines: 30-37
boardEntity takes a row, a readonly array of rows or undefined, and returns one row or undefined. A falsy value returns undefined. Array.isArray tells the two shapes apart, and the first element is used for an array. The cast on the other branch is an assertion that the value is a single row. The comment says boards operate on one board state.

## Scalar coercers
Lines: 39-64
str turns a value into a string, with an empty string for null or undefined; the loose comparison to null catches both. num converts with Number and returns the number if it is finite, else a fallback that defaults to zero, so NaN and infinity are replaced. bool uses Boolean. rows returns the value as a readonly array of rows when it is an array and an empty array otherwise. vec2 takes a field, treats a missing value as an empty object, asserts it has optional x and y, and returns a Vec2 using num for each so a missing coordinate becomes zero.

```mermaid
flowchart LR
A[EntityRow field] --> B[str]
A --> C[num]
A --> D[vec2]
D --> C
```

## Unit-row accessors
Lines: 66-81
unitPosition, unitTeam and unitHealth read the position, team and health of a unit row through vec2, str and num. A comment says they are shared by the battle, castle and world-map boards. Each is one line, which keeps field names in one place. The game board components elsewhere import these helpers.
