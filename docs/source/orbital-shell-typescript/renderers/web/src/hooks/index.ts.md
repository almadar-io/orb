## What this file is for
Lines: 1-56
This file is the barrel of the web renderer's hooks folder. It contains no logic, only export statements grouped by topic under short comments. A barrel lets consumers import many hooks from one path. Generated trait logic hooks import from this index, as one comment says.

The first groups export editor and compile related hooks: useFileSystem for WebContainer operations with its status and file types, useExtensions for editor language support, useFileEditor for open files, useCompile for schema compilation, usePreview, useAgentChat, useValidation and useDeepAgentGeneration. Each uses the form export of a name and type names with the type modifier, which exports types and values in one statement. Bus types are re-exported from @almadar/core with export type, and the deprecated EventListener name is an alias made with as.

```mermaid
flowchart LR
A[hooks index] --> B[editor hooks]
A --> C[bus types]
A --> D[UI hooks]
```

## Keyboard, slots and events
Lines: 57-98
useKeyboardRouter, keyChord and mergeCaptureTables come from the keyboard router file, which the comment calls the sole emitter of UI:KEY. The slot manager hook, DEFAULT_SLOTS and slot types come from useUISlots. useUIEvents and useTraitListens bridge UI events to state machines. claimDelivery is re-exported from the bus-claim library with a single line. The shared entity store group exports a creator, hooks, a tick frame runner and a context, for several traits bound to one shared entity that co-mutate it per frame.

## Removed hooks and queries
Lines: 100-137
A long comment records deletions: the useEntityData family and the mutation hooks were deleted, because components now receive pre resolved entity data as props and there is no auto fetch fallback. The query singleton hook and its parse function and types are exported, followed by the auth context stub that applications should replace with their own provider.

## Gestures, drag and drop
Lines: 139-191
Gesture hooks follow: useSwipeGesture, useLongPress, useDragReorder, usePullToRefresh and useCanvasGestures with their option and result types. The drag and drop group exports useDraggable with the ALMADAR_DND_MIME constant, and useDropZone. useRenderInterpolation, described as a fixed timestep lerp from a 30 Hz model to a 60 fps display, is exported with its types.

## Remaining exports
Lines: 193-210
The GitHub integration hooks cover status, connect, disconnect, repos, repo and branches. usePageHead is exported with its PageHeadInput type through a separate export type line, and useTickVisibility closes the file.

The hook files named here are defined elsewhere in the same folder, and the package index re-exports this barrel so apps import hooks from the package root.
