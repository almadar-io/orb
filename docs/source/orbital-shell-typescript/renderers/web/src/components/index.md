# components

This folder holds the React component behind every UI pattern in the web renderer. Components are sorted into four families: `core` for general interface parts, `avl` for the diagrams that draw Orbital programs, `game` for canvas drawing and game controls, and `learning` for science and algorithm canvases.

## Where it sits

```mermaid
flowchart LR
  core[src/core]
  hooks[src/hooks]
  lib[src/lib]
  comp[components]
  patterns[pattern registry]
  core --> comp
  hooks --> comp
  lib --> comp
  comp --> patterns
```

Arrows point from a thing to the things that use it. Components import atoms, hooks and helpers from [`core/`](../core/index.md), [`hooks/`](../hooks/index.md) and [`lib/`](../lib/index.md). The component folders in turn feed the pattern registry, which `pattern-sync` builds from them. The folder is part of the [`src`](../index.md) tree of the renderer, and of [orbital-shell-typescript](../../../../index.md).

## What it does, in plain terms

A program names a pattern such as a table, a chart or a draw-sprite. The renderer finds the component for that name and paints it. This folder is where those components live, in tiers: atoms (small parts), molecules (parts made of atoms) and organisms (whole sections tied to a trait). `core/organisms/` also holds `UISlotRenderer`, which maps slot content to components.

[`index.ts`](index.ts.md) is the top barrel. It re-exports the four core tiers, the game patterns file and the hooks, so one import path reaches most of the folder. The game molecules barrel is not part of it; those components are imported from their own path.

## Key concepts

- **Tier.** A component is an atom, a molecule, an organism or a template. The tier comes from the folder it sits in.
- **`patterns.ts`.** A curated allow list. `pattern-sync` walks the tree, finds every `patterns.ts` file and admits exactly the names exported there. See [`avl/patterns.ts`](avl/patterns.ts.md) and [`game/patterns.ts`](game/patterns.ts.md).
- **Family.** `core` is general UI, `avl` draws the visual language for orbitals, `game` holds drawables and game parts, `learning` holds subject canvases.
- **Barrel.** An `index.ts` that only re-exports. Each tier folder has one.
- **Event bus.** Interactive components emit declared events through `useEventBus` and do not call program logic directly.
- **Drawable.** A neutral draw descriptor (sprite, shape, text, mesh) that a canvas host paints in 2D or 3D. See [`game/`](game/index.md).

## How the code is organised

| Folder | What it holds |
|---|---|
| [`core/`](core/index.md) | The general family. Tiers: `atoms/` (only [TraitFrame](core/atoms/TraitFrame.tsx.md) here), [`molecules/`](core/molecules/index.md) (about 130 files plus `import/` and `markdown/`), [`organisms/`](core/organisms/index.md) (with `debug/`, `layout/`, `detail-looks/`) and `templates/`. |
| [`avl/`](avl/index.md) | Almadar Visual Language: [`atoms/`](avl/atoms/index.md) (SVG marks), [`molecules/`](avl/molecules/index.md) (edges, nodes, state machines) and `organisms/` (FlowCanvas, panels). |
| [`game/`](game/index.md) | [`atoms/`](game/atoms/index.md) (Draw atoms, HUD parts), [`molecules/`](game/molecules/index.md) (layers, Canvas, menus) and `templates/` ([GameShell](game/templates/GameShell.tsx.md)). |
| `learning/` | One atom, [LearningCanvas](learning/atoms/LearningCanvas.tsx.md), and six canvases such as [MathCanvas](learning/molecules/MathCanvas.tsx.md) and [AlgorithmCanvas](learning/molecules/AlgorithmCanvas.tsx.md). |
| [`index.ts`](index.ts.md) | The top barrel. |

## Reading order

1. [`index.ts`](index.ts.md), for what the folder exposes.
2. [`core/organisms/UISlotRenderer.tsx`](core/organisms/UISlotRenderer.tsx.md), the component that turns slot content into elements.
3. [`core/molecules/index.md`](core/molecules/index.md), for the general molecule set.
4. [`avl/atoms/index.md`](avl/atoms/index.md), then [`avl/molecules/index.md`](avl/molecules/index.md), for the diagram family.
5. [`game/index.md`](game/index.md), for the drawable atoms and canvas hosts.
6. [`learning/molecules/MathCanvas.tsx`](learning/molecules/MathCanvas.tsx.md), as an example of a subject canvas.

## For contributors

**Pure render.** Components draw props and emit events. Logic belongs in the program, in `orbital-core` or in std `.lolo` atoms, not here.

**Adding a pattern.** Put the component in the folder of its tier and family and export it. For `avl` and `game`, also add its name to that family's `patterns.ts`. Then run pattern sync so the registry and the language agree.

**Generated registry.** `core/organisms/component-registry.generated.ts` comes from the pattern-sync generator and must not be edited by hand.

**Tests.** Each tier folder has an `__tests__` folder beside its code, `learning/` included. Rebuild the package with `pnpm --filter @almadar/shell-web build` before something else reads it.
