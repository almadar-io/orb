# components/avl

AVL is the Almadar Visual Language, a drawing notation for the parts of an Orbital program: orbitals, entities, traits, states, transitions, guards and effects. This folder holds the React components that draw it, from single marks up to a whole zoomable canvas of an app.

## Where it sits

```mermaid
flowchart LR
  lib[src/lib avl-* helpers]
  atoms[atoms]
  mol[molecules]
  org[organisms]
  pat[patterns.ts]
  lib --> atoms
  atoms --> mol
  mol --> org
  mol --> pat
```

Arrows point from a thing to the things that use it. The marks in [`atoms/`](atoms/index.md) take their colors and shapes from the `avl-*` helpers in [`lib/`](../../lib/index.md). Molecules compose atoms, and organisms such as `FlowCanvas` compose molecules. `patterns.ts` lists which of these become render-ui patterns. The folder is part of [`components`](../index.md).

## What it does, in plain terms

The atoms are small SVG marks, one for each AVL concept. The molecules put marks together into pictures: a state machine, a circuit for a guard, an orbital with its traits, an event wire between two orbitals. They also hold the nodes and edges used on the React Flow canvas. The organisms are the canvas itself and its panels: `FlowCanvas`, a layers tree, an inspector and zoom overlays.

Only nine of these components are patterns a program can name. They are listed in [`patterns.ts`](patterns.ts.md), so glyphs and canvas parts do not leak onto the pattern list by accident.

## Key concepts

- **Tiers of atoms.** Structural (orbital, entity, trait, page, application), behavioral (state, transition, event, guard, effect), data (field, field type, binding, persistence) and expression (operator, s-expression, literal, binding reference).
- **Cosmic zoom.** The levels of detail of the canvas, from the system map down to one transition. Level names appear in `ModuleCard`, `DetailView` and `AvlTransitionDetail`.
- **FlowCanvas.** The version three canvas. Nodes show live renders of each orbital and edges show the events between screens.
- **Zoom band.** A range of zoom values that decides which card a node shows. It comes from `lib/avl-zoom-band`.
- **Custom edge.** A React Flow component for one connection kind: transitions, event wires, bindings, page references and backward transitions.
- **Allow list.** `patterns.ts`, read by `pattern-sync`, which admits exactly the names it exports.

## How the code is organised

| Path | What it holds |
|---|---|
| [`atoms/`](atoms/index.md) | 18 SVG marks, one per AVL concept, plus the barrel. |
| [`molecules/`](molecules/index.md) | State machines, circuits, glyphs, nodes, edges and knob editors. |
| `organisms/` | [FlowCanvas](organisms/FlowCanvas.tsx.md), [AvlGraphCanvas](organisms/AvlGraphCanvas.tsx.md), [LayersPanel](organisms/LayersPanel.tsx.md), [OrbInspector](organisms/OrbInspector.tsx.md), zoom overlays and the older scene renderers. |
| [`patterns.ts`](patterns.ts.md) | The nine components admitted as patterns. |

## Reading order

1. [`atoms/index.md`](atoms/index.md), for the notation itself.
2. [`molecules/index.md`](molecules/index.md), to see marks combined into pictures.
3. [`molecules/AvlStateMachine.tsx`](molecules/AvlStateMachine.tsx.md), the one state machine renderer.
4. [`organisms/FlowCanvas.tsx`](organisms/FlowCanvas.tsx.md), the canvas that is the app view.
5. [`patterns.ts`](patterns.ts.md), for what a program can use.

## For contributors

**Colors come from theme tokens.** Every AVL color is read through `lib/avl-theme`. Do not hard-code colors in a mark.

**A mark is not a pattern by default.** To expose a component to programs, add it to `patterns.ts`, then run pattern sync. Without that line it stays internal.

**Layout is shared.** ELK layout and zoom logic live in `lib/avl-*`. A component that needs them imports them; it does not copy them.

**Tests.** `atoms/`, `molecules/` and `organisms/` each have an `__tests__` folder. Rebuild the package with `pnpm --filter @almadar/shell-web build` before something else reads it.
