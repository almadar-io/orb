## What this file is for
Lines: 1-11
This file holds the standard layout of eight-column, five-row character sprite sheets. Its header says all characters share identical sheet geometry. It imports the AnimationDef and AnimationName types from spriteAnimationTypes.ts, and these are compile-time only.

## SHEET_COLUMNS
Lines: 12-13
SHEET_COLUMNS is the number eight, a const exported value. Each row of a sheet holds up to eight frames, and the comment names it the number of frames per row.

## SPRITE_SHEET_LAYOUT
Lines: 15-27
SPRITE_SHEET_LAYOUT is a Partial Record from AnimationName to AnimationDef. Partial makes every key optional, which matters because the comment says platformer names such as skate, jump and fall have no row on this sheet and resolve through an atlas manifest instead. The entries are idle on row zero with four frames at six frames per second looping, walk on row one with eight frames at ten, attack on row two with six frames at twelve not looping, hit on row three with three frames at eight not looping, and death on row four with six frames at eight not looping.

```mermaid
flowchart LR
A[SPRITE_SHEET_LAYOUT] --> B[looping rows]
A --> C[one-shot rows]
B --> D[idle and walk]
C --> E[attack, hit, death]
```

## How the crate uses it
Lines: 26-27
spriteAnimation.ts reads this table in getCurrentFrame, resolveFrame, transitionAnimation and tickAnimationState, and falls back to a default definition when a name is missing. It also imports SHEET_COLUMNS. The definition of AnimationDef is in core, and the atlas path is defined elsewhere.

```mermaid
flowchart LR
A[spriteSheetConstants] --> B[spriteAnimation]
C[spriteAnimationTypes] --> A
```
