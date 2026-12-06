## What this file is for
Lines: 1-32
This file defines VoteStackRenderer, a molecule-tier Compose renderer for an up and down vote control with a count between the arrows. It takes props, a Modifier and an onEvent callback. The semantics imports let the arrows report a selected state for accessibility.

It reads the palette and the userVote prop, deriving isUp and isDown booleans. The voteEvent name, disabled flag, size, orientation variant and an accessibility label are read with defaults.

## The arrow and count pieces
Lines: 33-44
arrow is a composable lambda taking an icon, a chosen flag and a description. It draws an AlmadarButton with no text, the semantics selected flag, and a payload whose next value is JsonNull when the arrow is already chosen, so tapping it again clears the vote, and otherwise up or down depending on the icon. A chosen arrow uses the secondary variant and others use ghost. The button sends voteEvent through onEvent. Using JsonNull for clearing a value is explicit data, not a guess.

count is a composable lambda drawing the integer count in bold text, with a smaller variant for small sizes.

```mermaid
flowchart LR
A[userVote] --> B[isUp or isDown]
B --> C[arrow]
D[count prop] --> E[count text]
C --> F[onEvent]
```

## The container
Lines: 45-66
A Surface with a small shape, the surface colour and a border gives the control its frame, and it dims with alpha when disabled. Inside, horizontal variants use a Row and others use a Column, each placing the up arrow, the count and the down arrow in that order.

```mermaid
stateDiagram-v2
NoVote --> Up : tap up
NoVote --> Down : tap down
Up --> NoVote : tap up again
Down --> NoVote : tap down again
```

The shell finds this renderer by pattern name. AlmadarButton, AlmadarText and almadarJson are defined elsewhere in the package.
