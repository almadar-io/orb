## What this file is for
Lines: 1-10
This file declares the TypeScript shape of the kernel's WebAssembly class. The header says it is the Kernel class surface of the kernel package, taking JSON strings in and returning JSON strings out. The wire data types such as DispatchWire, AppliedWire and FrameWire are imported from core's kernel-wire module, not defined here. It sits between the web renderer and the compiled kernel, so the renderer can be type-checked without importing the package itself.

## The KernelInstance dispatch and flight methods
Lines: 11-39
KernelInstance is an interface listing the methods the browser calls. dispatch, dispatchHeld and dropHeldPayload run events, with held payloads taking GPU completions. openFlight and endFlight track work the kernel did not wire. foldInOrder, deliverEmitToListeners, deliverOriginEmit and nextFold fold answers in flight order, as the comments cite EXEC-CONC-8. Returning strings keeps the wasm boundary simple, since only primitives and byte arrays cross it. foldInOrder takes a Uint8Array for the response, which the comment says avoids reserving three times the string length.

```mermaid
sequenceDiagram
participant Host
participant Kernel
Host->>Kernel: openFlight
Host->>Kernel: foldInOrder
Kernel-->>Host: FoldProgressWire
Host->>Kernel: endFlight
```

## Legs, mounts and frames
Lines: 40-61
statefulLeg, reseedLeg and foldBase shape the requests the client posts to a host. dispatchMount, restore and tick handle mounting, rollback and named ticks. frame, framePause, frameResume and tickCount drive the clock. sessionTheme, seedIdentity and sessionIdentity expose session data. Optional parameters are written with a question mark, and a return type of string or undefined says the kernel may have nothing to answer.

## Configuration and queries
Lines: 62-103
dispatchMode, hostDispatchMode and traitConfig return JSON text and throw for unregistered traits. The setter methods such as setViewerLocale, setHostFansOut, setRecordEntityAfter, setHopEffects, setTraceOn, setTraceCost and setFrameEffectResults switch recording and delivery behavior. takeTrace and takeTraceViews drain recorded items. bootMounts, routeMounts, pageCircuit and contractQuery read the program, and mount, enter, leave, setTraitOnScreen, seed and free manage a page. The free method releases the wasm memory.

```mermaid
flowchart LR
A[KernelInstance] --> B[dispatch group]
A --> C[trace group]
A --> D[mount group]
A --> E[12 more groups]
```

## Module and loader types
Lines: 105-122
KernelModule extends RuntimeKernelModule, imported from the package index, which is how an interface adds members. Its Kernel field is a constructor type, new with a Uint8Array and a client id, returning a KernelInstance. GpuHost is also a constructor, and isolate returns a Promise of another module with its own memory. KernelLoader is a function returning a promise of a KernelModule. The kernel client uses KernelInstance for every call it makes, and the loader types are consumed where a host starts the kernel, defined elsewhere.
