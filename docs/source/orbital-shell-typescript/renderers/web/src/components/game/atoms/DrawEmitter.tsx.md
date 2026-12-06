## What this file is for
Lines: 1-15
This file declares the draw-emitter atom, the particle emitter among the drawable atoms of the web renderer's game components. The header comment says what the atom means: each particle instantiates a template of drawables at a position, moves by a seeded velocity and gravity, and has its tracks sampled by age from 0 to 1.

A frame is a function of the paint clock, the seed and the particle index, so the picture is deterministic. The file's only runtime code is a stub that renders nothing, because the orbital canvas does the painting. The React component exists only so the pattern pipeline registers a draw-emitter pattern.

The type imports use import type, which erases them at compile time. They bring in ScenePos from @almadar/core, DrawableBase from the drawable contract and DrawableNode from paintDispatch, both under the web renderer's lib folder.

```mermaid
flowchart LR
A[DrawableBase] --> B[DrawEmitterProps]
C[ScenePos] --> B
D[DrawableNode] --> B
E[DrawEmitterOver] --> B
B --> F[DrawEmitter]
```

## The over tracks
Lines: 16-23
DrawEmitterOver is an interface of three optional number arrays: opacity, scale and rotate. Each array is sampled by particle age. One value holds steady and several values are interpolated evenly across the span from 0 to 1. Rotation is in radians. Optional fields use a question mark, so a track may be left out and is then not applied.

## The props
Lines: 25-49
DrawEmitterProps extends DrawableBase, which is defined elsewhere and carries the fields every drawable shares. Its type field is the literal string draw-emitter. A literal type like this makes a union of drawable props a discriminated union, so a switch on the type field narrows to the right props.

The other fields are the emitter position as a ScenePos, a template array of DrawableNode, the birth rate per second, an optional burst count, the lifetime in seconds, spread and speed as two-number tuples for ranges, an optional gravity, a required seed, an optional startMs and the over tracks. A tuple type fixes both the length and the type of each slot.

## The stub component
Lines: 51-56
DrawEmitter takes props named with a leading underscore, the convention for a parameter that is deliberately unused, and returns React.JSX.Element or null. It always returns null. The file then also has a default export of the same function, so it can be imported either by name or as the default.

```mermaid
classDiagram
DrawableBase <|-- DrawEmitterProps
DrawEmitterProps --> DrawEmitterOver : over
DrawEmitterProps --> DrawableNode : template
```

## How the crate uses it
Lines: 56-56
Other files that use it are not shown here. The header says the orbital canvas paints this atom and that the pattern pipeline registers it, and DrawableNode in paintDispatch is where emitter nodes would be routed. The painting code lives elsewhere.
