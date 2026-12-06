## What this file is for
Lines: 1-27
This is the sprite animation engine: pure functions for sprite sheet animation covering direction inference, frame computation, sheet resolution and animation state. The header says it has no React dependencies. It imports types from spriteAnimationTypes.ts, ANIMATION_NAMES from core, and the layout constants from spriteSheetConstants.ts. isAnimationName is a type predicate: it checks membership in the canonical list and narrows a plain string to AnimationName.

## Direction logic
Lines: 29-65
inferDirection turns a movement delta on the isometric grid into a FacingDirection. Zero movement defaults to southeast, and the sign of dx and dy picks southeast, southwest, northeast or northwest. resolveSheetDirection maps a facing to the sheet file direction and a flipX flag. Only southeast and southwest sheets exist, so northeast is the southwest sheet mirrored and northwest is the southeast sheet mirrored. The switch covers every member of the union, so no default branch is needed and the compiler can check it is exhaustive.

```mermaid
flowchart LR
A[dx and dy] --> B[inferDirection]
B --> C[FacingDirection]
C --> D[resolveSheetDirection]
D --> E[sheet and flipX]
```

## Frame rectangles and timing
Lines: 67-143
FrameRect holds a source x, y, width and height. frameRect computes sx as the frame modulo the column count times the frame width, and sy as the row times the frame height. The comment says it is the single home for this math shared by Sprite.tsx, useUnitSpriteAtlas.ts and resolveFrame. getCurrentFrameFromDef takes an AnimationDef and elapsed milliseconds. It computes the frame duration from the frame rate and, for a looping animation, takes the elapsed time modulo the total. A one-shot animation clamps to its last frame and reports finished. getCurrentFrame looks up a definition in SPRITE_SHEET_LAYOUT, with a default of four looping frames when the name has none.

## resolveFrame
Lines: 145-181
resolveFrame returns a ResolvedFrame or null. With no sheet urls it returns null. It prefers a real sheet for the facing, and otherwise falls back on the legacy mirror trick, built with an immediately invoked arrow function that yields the url and flip. A missing url gives null. It then reads the definition and current frame, calls frameRect with the number of frames as columns for a one-row sheet, and returns the url, rectangle and flipX.

```mermaid
sequenceDiagram
participant Caller
participant Resolve as resolveFrame
participant Rect as frameRect
Caller->>Resolve: urls, dims and state
Resolve->>Resolve: pick sheet and flip
Resolve->>Rect: frame, row, columns
Rect-->>Resolve: FrameRect
Resolve-->>Caller: ResolvedFrame
```

## Animation state management
Lines: 183-261
createUnitAnimationState returns an idle state facing southeast. transitionAnimation returns the same state when death has finished, keeps a looping animation from restarting while still updating its direction, and otherwise returns a new state with reset elapsed time. It never mutates its input: each result is a new object made with the spread operator. tickAnimationState advances elapsed time and recomputes the frame. When a one-shot animation ends it either stays on a finished death or moves to the queued animation, defaulting to idle.

```mermaid
stateDiagram-v2
[*] --> idle
idle --> walk : transition
walk --> idle : transition
idle --> attack : transition
attack --> idle : one-shot ends
attack --> death : transition
death --> death : terminal
```

## How the crate uses it
Lines: 260-261
Sprite components and the unit atlas hook named in the comments call these functions with the types in spriteAnimationTypes.ts and the constants in spriteSheetConstants.ts. Those components are defined elsewhere.
