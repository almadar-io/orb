# lib

The helper layer of the web renderer: about 120 files of functions, registries and types that are not React components. They hold the browser side of the kernel client, the answers to host asks (microphone, push, file picker, sign-in popup), the paint-time resolution of rows and bindings, the AVL diagram layout and converters, the drawing and sprite code for canvases, the debug registries and the helpers for the code editor.

## Where it sits

```mermaid
flowchart LR
  rt[shell-runtime]
  lib[lib]
  hooks[src/hooks]
  prov[src/providers]
  comp[src/components]
  rt --> lib
  lib --> hooks
  lib --> prov
  lib --> comp
```

Arrows point from a thing to the things that use it. `lib` leans on shared types and ports from `shell-runtime` (for example `HostAskError`) and on `@almadar/core`. [`hooks/`](../hooks/index.md), [`providers/`](../providers/index.md) and [`components/`](../components/index.md) import from it. The small helpers for the atoms live in [`core/lib`](../core/lib/index.md). The folder is part of the [`src`](../index.md) tree. Three sub-folders, `drawable/`, `drawable/orbital/` and `jazari/`, hold the drawing and state machine picture code.

## What it does, in plain terms

The files are grouped by topic, not by layer. Some are pure: geometry, diffing, layout math, sprite frame choice. Some are small in-memory registries used for debugging. Some answer a request from the kernel that only the browser can fulfil, such as opening the microphone or showing a consent popup. Some do the paint-time work the kernel hands to the renderer: resolve a row-set reference, resolve render bindings, reconcile slot content so unchanged parts keep their identity.

Three files are re-export shims kept for compatibility: `embedded-traits.ts`, `orbitalsByTrait.ts` and `wrapCallbackForEvent.ts` now point at the runtime's `ui` module.

## Key concepts

- **Host ask.** A request from the kernel for something only the host can do. `host-actions.ts` is the web shell's answer; `audio-in`, `file-picker`, `consent-popup`, `push-subscribe` and `video-decode` answer individual asks.
- **Row-set resolver.** Paint-time resolution of row-set references, answered by the kernel that holds the rows. See `row-set-resolver.ts`, `store-row-set-resolver.ts` and `browser-row-sets.ts`.
- **Render bindings.** Deferred entity and translation leaves of a render lambda, resolved in `resolve-render-bindings.ts`.
- **Painter2D.** The portable 2D draw interface in `painter2d.ts`; `webPainter2d.ts` wraps a canvas context.
- **AVL helpers.** The `avl-*` files: schema parser, ELK layout, layered graphs, zoom bands, event wires, play mapping and flow converters.
- **Registry.** A bounded in-memory log for debugging: `debugRegistry`, `guardRegistry`, `tickRegistry`, `traitRegistry` and `verificationRegistry`.
- **Bus claim.** At-most-once delivery for bus events, in `bus-claim.ts`.

## How the code is organised

| Group | Examples |
|---|---|
| Kernel client | [kernel-client](kernel-client.ts.md), [kernel-client-lazy](kernel-client-lazy.ts.md), [kernel-wire](kernel-wire.ts.md), [kernel-schema](kernel-schema.ts.md), [client-effect-executor](client-effect-executor.ts.md), [command-send-pump](command-send-pump.ts.md), [bus-claim](bus-claim.ts.md), [identity-cache](identity-cache.ts.md), [circuit-surface](circuit-surface.ts.md) |
| Host asks | [host-actions](host-actions.ts.md), [audio-in](audio-in.ts.md), [audio-out](audio-out.ts.md), [consent-popup](consent-popup.ts.md), [file-picker](file-picker.ts.md), [push-subscribe](push-subscribe.ts.md), [video-decode](video-decode.ts.md), [api-client](api-client.ts.md) |
| Rows and bindings | [row-set-resolver](row-set-resolver.ts.md), [store-row-set-resolver](store-row-set-resolver.ts.md), [browser-row-sets](browser-row-sets.ts.md), [rows-changed](rows-changed.ts.md), [resolve-render-bindings](resolve-render-bindings.ts.md), [trait-binding-resolver](trait-binding-resolver.ts.md), [pattern-resolver](pattern-resolver.ts.md) |
| Slots and rendering | [slot-definitions](slot-definitions.ts.md), [reconcile-slot-content](reconcile-slot-content.ts.md), [enter](enter.ts.md), [item-move](item-move.ts.md), [ThemedPortal](ThemedPortal.tsx.md), [portalRoot](portalRoot.ts.md), [propTypeMismatch](propTypeMismatch.ts.md) |
| AVL diagrams | [avl-schema-parser](avl-schema-parser.ts.md), [avl-elk-layout](avl-elk-layout.ts.md), [avl-flow-converter](avl-flow-converter.ts.md), [avl-layered-graph](avl-layered-graph.ts.md), [avl-zoom-band](avl-zoom-band.ts.md), [avl-event-wires](avl-event-wires.ts.md), [avl-theme](avl-theme.ts.md) |
| Drawing and sprites | [painter2d](painter2d.ts.md), [webPainter2d](webPainter2d.ts.md), [isometric](isometric.ts.md), [spriteAnimation](spriteAnimation.ts.md), [skinning](skinning.ts.md), [canvasTheme](canvasTheme.ts.md), [imageCache](imageCache.ts.md), [gameShared](gameShared.ts.md) |
| Debug and verification | [debugRegistry](debugRegistry.ts.md), [guardRegistry](guardRegistry.ts.md), [tickRegistry](tickRegistry.ts.md), [traitRegistry](traitRegistry.ts.md), [verificationRegistry](verificationRegistry.ts.md), [perf](perf.ts.md) |
| Editing and code | [codeAssist](codeAssist.ts.md), [codeCompletion](codeCompletion.ts.md), [codeDiagnostics](codeDiagnostics.ts.md), [editorMotions](editorMotions.ts.md), [derive-edit-focus](derive-edit-focus.ts.md), [design-classes](design-classes.ts.md), [selection-geometry](selection-geometry.ts.md), [wire-validation](wire-validation.ts.md) |
| Content | [parseContentSegments](parseContentSegments.ts.md), [lessonSegmentUtils](lessonSegmentUtils.ts.md), [lineDiff](lineDiff.ts.md), [mermaidTheme](mermaidTheme.ts.md), [relationLabel](relationLabel.ts.md), [displayField](displayField.ts.md) |
| Sub-folders | `drawable/` ([contract](drawable/contract.ts.md), [paintDispatch](drawable/paintDispatch.ts.md), [projector](drawable/projector.ts.md), [hitTest](drawable/hitTest.ts.md)), `drawable/orbital/` ([OrbitalSceneCanvas](drawable/orbital/OrbitalSceneCanvas.tsx.md), [OrbitalCanvas3D](drawable/orbital/OrbitalCanvas3D.tsx.md)), `jazari/` ([layout](jazari/layout.ts.md), [svg-paths](jazari/svg-paths.ts.md)). |
| Barrel | [index.ts](index.ts.md) |

## Reading order

1. [`index.ts`](index.ts.md), for the surface and the registries.
2. [`kernel-client.ts`](kernel-client.ts.md), for the browser's kernel-backed client role.
3. [`host-actions.ts`](host-actions.ts.md), for how host asks are answered.
4. [`row-set-resolver.ts`](row-set-resolver.ts.md), then [`resolve-render-bindings.ts`](resolve-render-bindings.ts.md), for paint-time resolution.
5. [`drawable/contract.ts`](drawable/contract.ts.md), then [`painter2d.ts`](painter2d.ts.md), for drawing.
6. [`avl-schema-parser.ts`](avl-schema-parser.ts.md), for the AVL helpers.

## For contributors

**The host answers, it does not decide.** Files such as `file-picker.ts` and `push-subscribe.ts` return raw I/O. Row filtering and ordering happen in the kernel; `row-set-resolver.ts` only asks it.

**One owner per concept.** Relation labels come from `relationLabel.ts`, line diffs from `lineDiff.ts`, display fields from `displayField.ts`, theme colors from `theme-color.ts`. Shims such as `orbitalsByTrait.ts` forward to the runtime's `ui` module; change the owner, not the shim.

**Tests.** `__tests__`, `drawable/__tests__` and `drawable/orbital/__tests__` hold the tests. Rebuild the package with `pnpm --filter @almadar/shell-web build` before something else reads it.
