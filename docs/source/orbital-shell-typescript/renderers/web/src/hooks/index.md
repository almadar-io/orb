# hooks

React hooks for the web renderer. They connect components to the event bus, the trait state machine, the UI slots and the browser: keyboard and gesture input, drag and drop, canvas camera, theme colors, code editing and file editing. A sub-folder, `circuit/`, holds the hooks that mount a page's kernel.

## Where it sits

```mermaid
flowchart LR
  lib[src/lib]
  prov[src/providers]
  hooks[hooks]
  comp[components]
  gen[generated trait hooks]
  lib --> hooks
  prov --> hooks
  hooks --> comp
  hooks --> gen
```

Arrows point from a thing to the things that use it. Hooks use registries and helpers from [`lib/`](../lib/index.md) and contexts from [`providers/`](../providers/index.md). Components in [`components/`](../components/index.md) call them. The barrel's header says generated trait logic hooks import from its index. Some providers, such as `UISlotContext`, import hooks too. A second, smaller hooks folder lives in [`core/`](../core/index.md) for the atoms. The folder is part of the [`src`](../index.md) tree.

## What it does, in plain terms

Hooks here fall into a few groups. Input hooks turn pointer, touch and keyboard activity into semantic events: `useKeyboardRouter`, `useKeyMapEvents`, `useSwipeGesture`, `useLongPress`, `usePullToRefresh`, `useCanvasGestures`. Drag hooks cover the HTML5 pair `useDraggable` and `useDropZone`, plus `useDragReorder`. Circuit hooks run the page's traits. A set of stub hooks (`useCompile`, `usePreview`, `useValidation`, `useAgentChat`, `useDeepAgentGeneration`) gives the UI the shape of an API that the consuming client fills in.

Hooks report results through callbacks or the event bus. Components decide what the results mean.

## Key concepts

- **`useUISlots`.** The slot manager. Traits paint content into named slots with `render-ui`; this hook holds that state.
- **`useTraitStateMachine`.** A thin adapter that runs a page's traits in the browser. The real logic of playing an event lives in the kernel.
- **`useUIEvents`.** Connects the event bus to a trait's state machine, with `useTraitListens`.
- **`useKeyboardRouter`.** The single place where `UI:KEY` events are emitted.
- **Stub hook.** A hook that gives the shape of an API but has no real call yet, such as `useCompile`. Their headers say so.
- **`useRowActions`.** Row-action filtering, payload building and firing, shared by every list component.
- **Circuit hooks.** The `circuit/` sub-folder: one kernel per page and thin React layers over it.

## How the code is organised

| Group | Files |
|---|---|
| Events and slots | [useUISlots](useUISlots.ts.md), [useUIEvents](useUIEvents.ts.md), [useTraitStateMachine](useTraitStateMachine.ts.md), [useClientEffects](useClientEffects.ts.md), [useSharedEntityStore](useSharedEntityStore.ts.md), [useTickVisibility](useTickVisibility.ts.md), [useTraitInspector](useTraitInspector.ts.md) |
| Keyboard and gestures | [useKeyboardRouter](useKeyboardRouter.ts.md), [useKeyMapEvents](useKeyMapEvents.ts.md), [useSwipeGesture](useSwipeGesture.ts.md), [useLongPress](useLongPress.ts.md), [usePullToRefresh](usePullToRefresh.ts.md), [useCanvasGestures](useCanvasGestures.ts.md) |
| Drag and drop | [useDraggable](useDraggable.ts.md), [useDropZone](useDropZone.ts.md), [useDragReorder](useDragReorder.ts.md), [useAlmadarDndCollision](useAlmadarDndCollision.ts.md), [useCanvasDnd](useCanvasDnd.tsx.md) |
| Canvas and media | [useCamera](useCamera.ts.md), [useCanvasTheme](useCanvasTheme.ts.md), [useThemeColors](useThemeColors.ts.md), [useImageCache](useImageCache.ts.md), [useUnitSpriteAtlas](useUnitSpriteAtlas.ts.md), [useRenderInterpolation](useRenderInterpolation.ts.md), [useGameAudio](useGameAudio.ts.md) |
| Editor and code | [useFileEditor](useFileEditor.ts.md), [useFileSystem](useFileSystem.ts.md), [useExtensions](useExtensions.ts.md), [useCodeAssist](useCodeAssist.ts.md), [useCodeCompletion](useCodeCompletion.ts.md), [useInlineTextEdit](useInlineTextEdit.ts.md) |
| Page and layout | [usePageHead](usePageHead.ts.md), [useContainerWidth](useContainerWidth.ts.md), [useOnScreen](useOnScreen.ts.md), [useRowActions](useRowActions.ts.md), [useQuerySingleton](useQuerySingleton.ts.md) |
| Stubs and services | [useCompile](useCompile.ts.md), [usePreview](usePreview.ts.md), [useValidation](useValidation.ts.md), [useAgentChat](useAgentChat.ts.md), [useDeepAgentGeneration](useDeepAgentGeneration.ts.md), [useAuthContext](useAuthContext.ts.md), [useGitHub](useGitHub.ts.md) |
| `circuit/` | Nine files: [useCircuitKernel](circuit/useCircuitKernel.ts.md), [useBusIngress](circuit/useBusIngress.ts.md), [useSlotFlush](circuit/useSlotFlush.ts.md), [useClientTicks](circuit/useClientTicks.ts.md), [useEntityBindingSource](circuit/useEntityBindingSource.ts.md), [useAwaitingSkeletonSource](circuit/useAwaitingSkeletonSource.ts.md), [useBrowserStore](circuit/useBrowserStore.ts.md), [programKernel](circuit/programKernel.ts.md), [transitionTap](circuit/transitionTap.ts.md). |
| Barrel | [index.ts](index.ts.md) |

## Reading order

1. [`index.ts`](index.ts.md), for the groups.
2. [`useUISlots.ts`](useUISlots.ts.md), the slot manager.
3. [`circuit/useCircuitKernel.ts`](circuit/useCircuitKernel.ts.md), where a page's store, trait index and client kernel are built.
4. [`circuit/useBusIngress.ts`](circuit/useBusIngress.ts.md), the one bus subscription that forwards events into the kernel.
5. [`circuit/useSlotFlush.ts`](circuit/useSlotFlush.ts.md), for how client effects become slot writes.
6. [`useKeyboardRouter.ts`](useKeyboardRouter.ts.md), as an example of one owner for one event kind.

## For contributors

**One owner per signal.** `UI:KEY` events come from `useKeyboardRouter` only. Slot writes from client effects come from `useSlotFlush` only. Do not add a second emitter.

**One kernel per program.** `circuit/programKernel.ts` records the rule (cited in its header as EXEC-LOAD-2): a program's pages and the lazy pages it opens run in the kernel its first page built. Read `docs/Almadar_Execution_Semantics.md` before changing mounting.

**Stubs are marked.** A hook whose header calls it a stub, such as `useCompile`, waits for the consuming client to provide the call. Fill it in the client, not by guessing here.

**Tests.** `__tests__` and `circuit/__tests__` hold the hook tests, using the helpers in [`test-support/`](../test-support/index.ts.md). Rebuild the package with `pnpm --filter @almadar/shell-web build` before something else reads it.
