# components/core

This is the general family of UI components in the web renderer: buttons-and-forms level parts, layouts, tables, charts, documents, the code viewer and the debug panel. It holds everything a program can draw that is not an AVL diagram, a game canvas or a learning canvas.

## Where it sits

```mermaid
flowchart LR
  atoms[src/core atoms]
  mol[core/molecules]
  org[core/organisms]
  tpl[core/templates]
  atoms --> mol
  mol --> org
  org --> tpl
```

Arrows point from a thing to the things that use it. The smallest parts live in [`src/core/atoms`](../../core/atoms/index.md), not here; this folder starts at molecules. Molecules compose them, organisms compose molecules, and templates compose organisms. The parent is [`components`](../index.md), whose barrel re-exports all four tiers. Organisms also import AVL pieces from [`components/avl`](../avl/index.md) (for example `StateMachineView`).

## What it does, in plain terms

The folder is organised by tier. [`molecules/`](molecules/index.md) holds about 130 components made of atoms: forms, lists, charts, navigation, document tools and layout parts. [`organisms/`](organisms/index.md) holds the larger pieces tied to the runtime: the slot renderer, forms, detail panels, the debug panel and the layouts. `templates/` holds four page shells. `atoms/` holds only one file, `TraitFrame`.

## Key concepts

- **Molecule.** A component built from atoms, with no direct tie to one entity.
- **Organism.** A larger piece that binds to an entity or to the runtime, such as `Form`, `DetailPanel` or `UISlotRenderer`.
- **Template.** A page shell that takes data through its entity prop only. Its base props are in [`templates/types.ts`](templates/types.ts.md).
- **TraitFrame.** An atom that shows the current frame of another trait inside a pattern tree: [`atoms/TraitFrame.tsx`](atoms/TraitFrame.tsx.md).
- **Slot.** A named screen region filled by `render-ui`. `ModalSlot`, `DrawerSlot` and `ToastSlot` wrap slot content in a real modal, drawer or toast.
- **Demotion.** Some components moved from organisms to molecules when they had no entity binding. The organisms barrel says so in a closing comment.

## How the code is organised

| Folder | What it holds |
|---|---|
| `atoms/` | [TraitFrame](atoms/TraitFrame.tsx.md) and a [barrel](atoms/index.ts.md). |
| [`molecules/`](molecules/index.md) | General molecules, with `import/` (data import steps) and `markdown/` (markdown, code, mermaid). |
| [`organisms/`](organisms/index.md) | [UISlotRenderer](organisms/UISlotRenderer.tsx.md), [Form](organisms/Form.tsx.md), [DetailPanel](organisms/DetailPanel.tsx.md), plus `debug/`, `layout/` and `detail-looks/`. |
| `templates/` | [AuthLayout](templates/AuthLayout.tsx.md), [DashboardLayout](templates/DashboardLayout.tsx.md), [GenericAppTemplate](templates/GenericAppTemplate.tsx.md), [CounterTemplate](templates/CounterTemplate.tsx.md). |

## Reading order

1. [`organisms/UISlotRenderer.tsx`](organisms/UISlotRenderer.tsx.md), the central component of the renderer.
2. [`molecules/index.md`](molecules/index.md), for the common building blocks.
3. [`organisms/index.md`](organisms/index.md), for the larger sections and the debugger.
4. [`templates/DashboardLayout.tsx`](templates/DashboardLayout.tsx.md), the app shell.
5. [`atoms/TraitFrame.tsx`](atoms/TraitFrame.tsx.md), for how one trait's output nests in another's.

## For contributors

**Put a component in the lowest tier that fits.** If it needs no entity binding, it is a molecule, not an organism.

**Generated files.** `organisms/component-registry.generated.ts` is written by the pattern-sync generator and must not be edited by hand.

**Templates take data through `entity`.** Every template extends `TemplateProps` so the data stays JSON-compatible.

**Tests.** Each tier has an `__tests__` folder, and `debug/`, `layout/` and `markdown/` have their own. Rebuild the package with `pnpm --filter @almadar/shell-web build` before something else reads it.
