# components/game/atoms

The smallest game parts. There are two kinds: the neutral Draw atoms that a canvas paints (sprite, shape, text, mesh, group, emitter, skinned mesh), and simple screen parts such as a health bar, a score, a timer, dialogue and choice buttons, plus two audio atoms.

## Where it sits

```mermaid
flowchart LR
  contract[lib/drawable contract]
  painter[lib/painter2d]
  atoms[game/atoms]
  mol[game/molecules]
  pat[game/patterns.ts]
  contract --> atoms
  painter --> atoms
  atoms --> mol
  atoms --> pat
```

Arrows point from a thing to the things that use it. The Draw atoms take their shared vocabulary from `lib/drawable/contract` and paint through the `Painter2D` interface in [`lib/`](../../../lib/index.md). The [molecules](../molecules/index.md) compose them, and seven of them are listed in [`../patterns.ts`](../patterns.ts.md). The parent is [`components/game`](../index.md).

## What it does, in plain terms

A Draw atom declares one kind of drawable. Its props are the descriptor, and its file also holds the 2D paint function. The 3D scene draws the same descriptor in orbital-canvas, so the same child works in either mode. Used as JSX children, the atoms register themselves with a draw host.

The other atoms are plain React parts for a game screen. They show values a program passes in and report presses through callbacks or events.

## Key concepts

- **Draw atom.** One descriptor with two backends: 2D through the painter, 3D through the scene. Examples: [DrawSprite](DrawSprite.tsx.md), [DrawShape](DrawShape.tsx.md), [DrawText](DrawText.tsx.md).
- **DrawGroup.** A container that moves, scales and rotates its children together, so a token made of several parts travels as one node.
- **DrawEmitter.** A particle emitter whose particles each instantiate a template of drawables.
- **Skinned mesh.** [DrawSkinnedMesh](DrawSkinnedMesh.tsx.md) paints a bind-pose mesh deformed by linear blend skinning.
- **Press and release.** [ControlButton](ControlButton.tsx.md) reports both, since games need to know when a button is held.
- **Audio cue.** [GameAudioCue](GameAudioCue.tsx.md) renders nothing and plays sounds a `.lolo` program has already decided on.

## How the code is organised

| Kind | Files |
|---|---|
| Draw atoms | [DrawSprite](DrawSprite.tsx.md), [DrawShape](DrawShape.tsx.md), [DrawText](DrawText.tsx.md), [DrawMesh](DrawMesh.tsx.md), [DrawSkinnedMesh](DrawSkinnedMesh.tsx.md), [DrawGroup](DrawGroup.tsx.md), [DrawEmitter](DrawEmitter.tsx.md) |
| Status and HUD | [HealthBar](HealthBar.tsx.md), [ScoreDisplay](ScoreDisplay.tsx.md), [TimerDisplay](TimerDisplay.tsx.md), [StateIndicator](StateIndicator.tsx.md), [MiniMap](MiniMap.tsx.md) |
| Input and dialogue | [ControlButton](ControlButton.tsx.md), [ChoiceButton](ChoiceButton.tsx.md), [DialogueBubble](DialogueBubble.tsx.md) |
| Audio | [GameAudioCue](GameAudioCue.tsx.md), [GameAudioToggle](GameAudioToggle.tsx.md) |

## Reading order

1. [`DrawSprite.tsx`](DrawSprite.tsx.md), the most used Draw atom and its fallback for missing assets.
2. [`DrawShape.tsx`](DrawShape.tsx.md) and [`DrawText.tsx`](DrawText.tsx.md), for the other two basics.
3. [`DrawGroup.tsx`](DrawGroup.tsx.md), for how drawables nest.
4. [`HealthBar.tsx`](HealthBar.tsx.md), a plain presentational atom.
5. [`GameAudioCue.tsx`](GameAudioCue.tsx.md), for how sound is triggered from a program.

## For contributors

**Both backends.** A Draw atom must work in 2D and 3D from one descriptor. The 3D drawing is in orbital-canvas, outside this folder.

**Presentational atoms stay dumb.** `TimerDisplay` shows seconds and a running flag; it does not count. `HealthBar` shows a ratio. Time, scores and health live in the program.

**Admission as a pattern.** The seven Draw atoms are admitted by name in [`../patterns.ts`](../patterns.ts.md). The other atoms are not patterns unless listed there.

**Tests.** The `__tests__` folder beside the atoms covers them. Rebuild the package with `pnpm --filter @almadar/shell-web build` before something else reads it.
