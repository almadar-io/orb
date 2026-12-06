## What this file is for
Lines: 1-59
This file holds generalized type definitions and small pure functions for tactical game state. The header says it was extracted from a game called Trait Wars and generalized for any game project.

Position is an x and y pair. GameUnit has an id, a name, a character type, a team restricted to player, enemy or neutral through a string literal union, a position, health values, movement, attack, defense and a list of UnitTrait. UnitTrait has a name, current state, state list and cooldown. BoardTile has a terrain and optional unitId and isBlocked flags. GamePhase is a union of four phases. GameState holds a two-dimensional board array, a record of units by id, the phase, turn, active team, an optional selected unit, and the lists of valid moves and attack targets.

GameAction is a discriminated union: each member has a type literal, and members carry different payload fields. Switching on type gives the compiler enough information to know which fields exist in each case.

```mermaid
classDiagram
GameState --> BoardTile : board
GameState --> GameUnit : units
GameUnit --> UnitTrait : traits
GameUnit --> Position : position
```

## Creating the initial state
Lines: 60-98
createInitialGameState takes a width, a height, a list of units and a default terrain parameter, whose default is floorStone. It builds the board with nested Array.from calls that take a length option and a factory function, so each tile is a fresh object and rows do not share references. It then fills a record of units by id and, when a unit's position lies on the board, stores the unit id in its tile. The bounds check only tests the upper limit, so a negative coordinate is not rejected here. It returns a state starting at the observation phase, turn one, player team and empty move lists.

## Moves and attack targets
Lines: 99-185
calculateValidMoves returns an empty array for an unknown unit. Otherwise it loops over a square around the unit and keeps cells whose Manhattan distance, the sum of absolute offsets, is between one and the unit's movement and which are inside the board, have no unit and are not blocked. The condition uses short-circuit logic so out-of-range indexes are never read.

calculateAttackTargets checks the four adjacent directions, destructured from an array of objects in a for of loop, and keeps tiles that hold a unit of a different team.

```mermaid
flowchart LR
A[GameState and unitId] --> B[calculateValidMoves]
A --> C[calculateAttackTargets]
B --> D[Position list]
C --> D
```

The gameShared file in this folder re-exports these types and functions, and game components elsewhere consume them.
