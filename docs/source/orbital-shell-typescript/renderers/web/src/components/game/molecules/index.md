# components/game/molecules

Game molecules combine the game atoms into larger parts: the canvas that paints drawables, batched draw layers, a heads-up display, menus, touch controls, and the pieces of the learning games for young children. The folder holds no game rules. State lives in the `.lolo` program, and these components draw it.

## Where it sits

```mermaid
flowchart LR
  atoms[game/atoms]
  drawable[lib/drawable]
  orbital[lib/drawable/orbital]
  mol[game/molecules]
  tpl[game/templates]
  atoms --> mol
  drawable --> mol
  orbital --> mol
  mol --> tpl
```

Arrows point from a thing to the things that use it. The molecules use the [atoms](../atoms/index.md) and, in `Canvas` and `Canvas2D`, the painters, projector and hit-test code under `lib/drawable/` in [`lib/`](../../../lib/index.md), including the WebAssembly-backed `OrbitalSceneCanvas` and `OrbitalCanvas3D`. [GameShell](../templates/GameShell.tsx.md) in `../templates/` takes composed molecules as overlays. The parent is [`components/game`](../index.md). Four of the draw layers are listed in [`../patterns.ts`](../patterns.ts.md).

## What it does, in plain terms

`Canvas` is the host. It takes a mode, a camera and a list of drawables, and picks a painter: `Canvas2D` for 2D, or the orbital canvases for 3D and scene views. It also translates the neutral camera and forwards click and hover events.

The layer molecules each batch many items into one descriptor: `DrawSpriteLayer`, `DrawShapeLayer`, `DrawTextLayer` and `DrawFxLayer`. The HUD and menu molecules arrange stat badges and choice buttons. The Sequencer molecules let a child drag action tiles into slots, and the state viewers show a state machine in a form suited to the child's age.

## Key concepts

- **Canvas host.** [Canvas](Canvas.tsx.md) selects 2D or 3D from a `mode` prop; both consume the same drawables list.
- **Layer.** A batched pass. Cost grows with the number of layers and not with the number of items. `DrawFxLayer` sends its descriptor and clock to the shared Rust projector through the kernel WebAssembly module.
- **ControlGrid.** One molecule for touch controls, with a `kind` prop selecting action buttons or a directional pad.
- **Sequencer tier.** Learning game parts: [ActionTile](ActionTile.tsx.md) is dragged from the [ActionPalette](ActionPalette.tsx.md) into [SequenceBar](SequenceBar.tsx.md) slots.
- **TraitSlot.** A generic equippable slot with drag and drop that shows a state viewer on hover.
- **TraitStateViewer.** Shows a state machine in a linear, compact or full variant for different ages.

## How the code is organised

| Kind | Files |
|---|---|
| Canvas hosts | [Canvas](Canvas.tsx.md), [Canvas2D](Canvas2D.tsx.md) |
| Draw layers | [DrawSpriteLayer](DrawSpriteLayer.tsx.md), [DrawShapeLayer](DrawShapeLayer.tsx.md), [DrawTextLayer](DrawTextLayer.tsx.md), [DrawFxLayer](DrawFxLayer.tsx.md) |
| HUD and menus | [GameHud](GameHud.tsx.md), [StatBadge](StatBadge.tsx.md), [GameMenu](GameMenu.tsx.md), [ControlGrid](ControlGrid.tsx.md) |
| Sequencer | [ActionPalette](ActionPalette.tsx.md), [ActionTile](ActionTile.tsx.md), [SequenceBar](SequenceBar.tsx.md), [TraitSlot](TraitSlot.tsx.md) |
| State machine teaching | [StateGraph](StateGraph.tsx.md), [StateJsonView](StateJsonView.tsx.md), [TraitStateViewer](TraitStateViewer.tsx.md) |
| Barrel | [index.ts](index.ts.md), which also re-exports everything from `lib/gameShared`. |

## Reading order

1. [`index.ts`](index.ts.md), for the flat surface.
2. [`Canvas.tsx`](Canvas.tsx.md), for how mode selects a painter.
3. [`Canvas2D.tsx`](Canvas2D.tsx.md), a pure walker over the drawables.
4. [`DrawSpriteLayer.tsx`](DrawSpriteLayer.tsx.md), for batching.
5. [`GameHud.tsx`](GameHud.tsx.md) and [`StatBadge.tsx`](StatBadge.tsx.md), for the HUD.
6. [`SequenceBar.tsx`](SequenceBar.tsx.md), then [`TraitSlot.tsx`](TraitSlot.tsx.md), for drag and drop.

## For contributors

**The canvas owns no game data.** Its only local state is view state: viewport size, camera and image caches. A feature that needs game state belongs in the program.

**One camera vocabulary.** `Canvas` maps the neutral core camera to each host's older terms. Add camera options there, not in a host.

**Layers keep to one descriptor.** A new batched pass follows the layer pattern: one descriptor, items inside it, composed from the matching atom.

**Tests.** The `__tests__` folder beside the molecules covers them. Rebuild the package with `pnpm --filter @almadar/shell-web build` before something else reads it.
