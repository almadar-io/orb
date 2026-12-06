# components/avl/molecules

AVL molecules combine the marks from the atoms folder into whole pictures: a state machine, a guard drawn as a circuit, an orbital with its traits. The folder also holds the nodes and edges that the React Flow canvas draws, and a few editors for knobs and design guides.

## Where it sits

```mermaid
flowchart LR
  atoms[avl/atoms]
  libavl[lib/avl-*]
  mol[avl/molecules]
  org[avl/organisms]
  pat[patterns.ts]
  atoms --> mol
  libavl --> mol
  mol --> org
  mol --> pat
```

Arrows point from a thing to the things that use it. Molecules build on the [atoms](../atoms/index.md) and on layout, zoom and converter helpers in [`lib/`](../../../lib/index.md) (`avl-elk-layout`, `avl-flow-converter`, `avl-zoom-band`). The organisms in `../organisms/` such as `FlowCanvas` use them, and six of them are listed in [`../patterns.ts`](../patterns.ts.md). The parent is [`components/avl`](../index.md).

## What it does, in plain terms

Some molecules are static pictures. `AvlStateMachine` draws a trait's states and transitions left to right using the ELK layout engine. `AvlCircuit` draws an expression as an electrical circuit and can animate an evaluation trace. `AvlOrbitalUnit`, `AvlClosedCircuit` and `AvlEmitListen` draw an orbital, a ring-shaped machine and the wire between two orbitals.

Others are React Flow pieces: nodes such as `SystemNode` and `TraitCardNode`, and custom edges for transitions, event wires, bindings and pages. Zoom-band cards such as `ModuleCard` and `DetailView` are what a node shows at a given zoom.

## Key concepts

- **AvlStateMachine.** The one state machine renderer. It can show an execution position: the active state and the transition that just fired.
- **Custom edge.** A component React Flow renders for each connection of one type, for example `AvlTransitionEdge` and `AvlEventWireEdge`.
- **Zoom band card.** A card tuned to a zoom range: `ModuleCard` (0.4 to 1.0 times), `DetailView` (2.5 to 5 times).
- **AvlExplain.** The shared hover and focus explanation every AVL mark uses.
- **Knob.** A declared config setting of a behavior. `KnobField` and `KnobSettingRow` edit one.
- **Design overlays.** `DesignSelectionOverlay` and `DesignGuidesOverlay` draw editing handles and smart guides over a paused canvas card.

## How the code is organised

| Kind | Examples |
|---|---|
| State machines | [AvlStateMachine](AvlStateMachine.tsx.md), [MiniStateMachine](MiniStateMachine.tsx.md), [AvlClosedCircuit](AvlClosedCircuit.tsx.md), [BehaviorView](BehaviorView.tsx.md) |
| Circuits and transitions | [AvlCircuit](AvlCircuit.tsx.md), [AvlExprTree](AvlExprTree.tsx.md), [AvlTransitionDetail](AvlTransitionDetail.tsx.md), [AvlTransitionExplainer](AvlTransitionExplainer.tsx.md), [AvlTransitionLane](AvlTransitionLane.tsx.md) |
| Orbitals and glyphs | [AvlOrbitalUnit](AvlOrbitalUnit.tsx.md), [AvlOrbitalMachine](AvlOrbitalMachine.tsx.md), [AvlGlyph](AvlGlyph.tsx.md), [AvlBehaviorGlyph](AvlBehaviorGlyph.tsx.md), [AvlSlotMap](AvlSlotMap.tsx.md), [AvlEmitListen](AvlEmitListen.tsx.md), [AvlSwimLane](AvlSwimLane.tsx.md) |
| Canvas nodes | [SystemNode](SystemNode.tsx.md), [TraitCardNode](TraitCardNode.tsx.md), [OrbPreviewNode](OrbPreviewNode.tsx.md), [ModuleCard](ModuleCard.tsx.md), [DetailView](DetailView.tsx.md) |
| Canvas edges | [AvlTransitionEdge](AvlTransitionEdge.tsx.md), [AvlBackwardEdge](AvlBackwardEdge.tsx.md), [AvlBindingEdge](AvlBindingEdge.tsx.md), [AvlEventWireEdge](AvlEventWireEdge.tsx.md), [AvlPageEdge](AvlPageEdge.tsx.md), [EventFlowEdge](EventFlowEdge.tsx.md) |
| Editors and overlays | [KnobField](KnobField.tsx.md), [KnobSettingRow](KnobSettingRow.tsx.md), [DesignSelectionOverlay](DesignSelectionOverlay.tsx.md), [DesignGuidesOverlay](DesignGuidesOverlay.tsx.md), [AvlExplain](AvlExplain.tsx.md), [AvlEffectChip](AvlEffectChip.tsx.md) |
| Barrel | [index.ts](index.ts.md), which also re-exports layout and zoom helpers from `lib/`. |

## Reading order

1. [`index.ts`](index.ts.md), for the public surface.
2. [`AvlStateMachine.tsx`](AvlStateMachine.tsx.md), the main picture.
3. [`AvlCircuit.tsx`](AvlCircuit.tsx.md), for how an expression becomes a circuit.
4. [`AvlTransitionEdge.tsx`](AvlTransitionEdge.tsx.md), then [`TraitCardNode.tsx`](TraitCardNode.tsx.md), for the canvas pieces.
5. [`ModuleCard.tsx`](ModuleCard.tsx.md) and [`DetailView.tsx`](DetailView.tsx.md), for zoom bands.
6. [`KnobSettingRow.tsx`](KnobSettingRow.tsx.md), for how a knob answer becomes a mutation.

## For contributors

**Patterns are listed elsewhere.** Only `AvlStateMachine`, `AvlGlyph`, `BehaviorView`, `ModuleCard`, `AvlTransitionExplainer` and `AvlTransitionDetail` are admitted as patterns, in [`../patterns.ts`](../patterns.ts.md). A new molecule is internal until it is added there and pattern sync is run.

**Compose atoms, do not redraw.** Use the marks in `../atoms/`. Colors come from `lib/avl-theme`.

**Knob edits go through core.** `KnobSettingRow` turns an answer into mutations with the core function `answerToMutations` and emits a trait config change; it does not write program state itself.

**Tests.** The folder has an `__tests__` folder. Rebuild the package with `pnpm --filter @almadar/shell-web build` before something else reads it.
