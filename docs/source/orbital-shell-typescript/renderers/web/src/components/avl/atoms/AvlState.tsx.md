## What this file is for
Lines: 1-16
This file defines AvlState, the SVG atom that draws a state of a state machine in the Almadar Visual Language as a pill-shaped rounded rectangle with the state name, an initial marker and a terminal double border. It belongs to the behavioral primitives tier. After the use client directive it imports React, AvlBaseProps, the STATE_COLORS table and the StateRole type from the avl-theme library.

AvlStateProps extends the base with an optional name, isInitial and isTerminal flags, width and height, an optional role, and an optional transition count. The doc comments mark the last two as version 2 additions: a role gives a role-based fill color that overrides the plain look, and the transition count drives a proportional width.

## Computing the width
Lines: 17-24
computeWidth takes an explicit width and an optional transition count. It returns the explicit width when given, using the loose comparison != null, which is true for both null and undefined. Otherwise it returns 100 when there is no count, 160 for five or more transitions, 130 for three or more, and 100 below that. A state with more connections is drawn wider, so there is room for more arrows.

## The component's colors
Lines: 25-47
AvlState destructures its props with defaults: position zero, not initial, not terminal, a height of 40, the primary color variable and opacity 1. The width has no default and is renamed explicitWidth in the destructuring, so the computed width can take the name width. The corner radius is half the height, which makes the ends fully round.

The role colors are read from STATE_COLORS only when a role is set; without a role the fill is none and the stroke and text use the plain color. A role gives a fill, a border and a text color from the table.

```mermaid
stateDiagram-v2
[*] --> Plain
Plain --> RoleColored : role set
RoleColored --> Plain : role cleared
```

## What it draws
Lines: 48-108
The output is a group translated to the given position, so all inner coordinates start at zero. When isInitial is true, a small filled circle is drawn to the left of the shape. When isTerminal is true, a second outlined rectangle, 4 units larger on every side and at 50 percent opacity, makes the double border. The main rectangle follows with a 2 pixel stroke. Each optional part uses the logical and operator, so nothing renders when its flag is off.

The state name is centered in the shape, bigger and bolder when a role is set. The displayName line ends the file.

```mermaid
flowchart LR
A[isInitial] --> B[Left marker]
C[isTerminal] --> D[Outer border]
E[Props] --> F[Main pill]
E --> G[Name text]
```

## How the crate uses it
Lines: 108-108
The atoms index re-exports it and the AVL entry exports it with the role types. State machine and closed circuit molecules draw one AvlState for each state. The colors and role types are defined in the avl-theme library, outside this file.
