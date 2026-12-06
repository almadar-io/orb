# components/game

This folder holds the game side of the web renderer: neutral draw atoms (sprite, shape, text, mesh and others), the Canvas that paints them in 2D or 3D, and the small parts of a game screen such as a health bar, a score, a menu and touch controls. A game board is not written in React here. A program composes these parts in `.lolo`, and the canvas draws them.

## Where it sits

```mermaid
flowchart LR
  drawable[src/lib/drawable]
  atoms[game/atoms]
  mol[game/molecules]
  tpl[game/templates]
  pat[patterns.ts]
  drawable --> atoms
  atoms --> mol
  mol --> tpl
  atoms --> pat
```

Arrows point from a thing to the things that use it. The draw atoms use the drawable contract, painter and projector in [`lib/`](../../lib/index.md) (`lib/drawable/`). Molecules such as `Canvas` and the layers compose the atoms, and `GameShell` in `templates/` sits around them. [`patterns.ts`](patterns.ts.md) admits seven atoms and four molecules as render-ui patterns. The parent is [`components`](../index.md), whose barrel re-exports `patterns.ts`.

## What it does, in plain terms

A canvas element takes a mode (2D or 3D), a camera and a list of draw children. Each child is a descriptor: a sprite, a shape, a piece of text, a mesh, a group or a particle emitter. The 2D host walks the list and paints each one through a small painter interface. The 3D host sends the same descriptors to the WebAssembly renderer. Tiles, units, health bars and labels are all draw children composed in `.lolo`.

Around the canvas sit ordinary game parts: heads-up display badges, a title or pause menu, a control grid, dialogue and choice buttons. Another group serves the learning games for young children: draggable action tiles, a sequence bar and state machine viewers.

## Key concepts

- **Drawable.** A neutral descriptor of something to draw, with two backends: a 2D painter and the 3D scene. Atoms in [`atoms/`](atoms/index.md) declare them.
- **Painter2D.** The portable 2D drawing interface. The web painter wraps a canvas context.
- **Layer.** A molecule that batches many shapes, sprites or text labels into one descriptor, so cost grows with layers and not with item count.
- **Canvas host.** [`Canvas`](molecules/Canvas.tsx.md) chooses the painter by mode. [`Canvas2D`](molecules/Canvas2D.tsx.md) is the thin 2D walker.
- **Pure presentational.** HUD parts such as `HealthBar` and `TimerDisplay` show values a program supplies. They do not count time or keep game state.
- **Sequencer tier.** The drag-and-drop learning game for ages five to eight, built from `ActionTile`, `ActionPalette`, `SequenceBar` and `TraitSlot`.

## How the code is organised

| Path | What it holds |
|---|---|
| [`atoms/`](atoms/index.md) | Seven Draw atoms, audio cue and toggle, HUD parts, dialogue and choice buttons. |
| [`molecules/`](molecules/index.md) | Canvas hosts, draw layers, HUD, menu, control grid, Sequencer parts, state graph and viewers. |
| `templates/` | [GameShell](templates/GameShell.tsx.md), the full-screen game surface with the game skin. |
| [`patterns.ts`](patterns.ts.md) | The allow list of drawable patterns. |

## Reading order

1. [`patterns.ts`](patterns.ts.md), for which components a program can use.
2. [`atoms/DrawSprite.tsx`](atoms/DrawSprite.tsx.md), a typical Draw atom with its two backends.
3. [`molecules/Canvas.tsx`](molecules/Canvas.tsx.md), then [`molecules/Canvas2D.tsx`](molecules/Canvas2D.tsx.md), the hosts.
4. [`molecules/DrawSpriteLayer.tsx`](molecules/DrawSpriteLayer.tsx.md), for batching.
5. [`templates/GameShell.tsx`](templates/GameShell.tsx.md), for the full-screen surface.

## For contributors

**Drawables carry no game data.** Boards are composed in `.lolo`. A host walks a list and paints; it does not own tiles, units or rules.

**Adding a drawable.** Declare the atom with both backends, add it to `patterns.ts`, and run pattern sync. The file's header says the scanner admits only names listed there.

**Missing assets stay visible.** `DrawSprite` logs each distinct missing-asset problem once and paints a fallback square so a broken asset is never invisible.

**Tests.** `atoms/`, `molecules/` and `templates/` each have an `__tests__` folder. Rebuild the package with `pnpm --filter @almadar/shell-web build` before something else reads it.
