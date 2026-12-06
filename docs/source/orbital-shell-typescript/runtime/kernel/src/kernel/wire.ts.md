## What this file is for
Lines: 1-24
This file declares the TypeScript view of the kernel module's boundary. The header says the server-role kernel's wire types come from the core kernel-wire module, generated from the Rust embed wire, and are re-exported here; only the Server class surface lives in this file. It uses import type and an export type block with braces, which re-exports names that exist only at compile time.

FiredByOrbital is an indexed access type naming the fired field of FrameWire.

## GPU and canvas handles
Lines: 26-100
KernelGpuHost is the wasm GpuHost, installed into a server so it can hold gpu asks. KernelCanvas3D describes the wasm 3D canvas: setScene, resize, render, frame, pointer methods, wheel, camera methods and free. Data crosses the boundary as JSON text. KernelSceneCanvas describes the 2D scene canvas with input, accessibility, semantic tree and contrast audit methods. The two factory types take an HTMLCanvasElement and return a promise of a handle.

Every method is declared in an interface, so the file produces no runtime code: it tells the compiler what shape the wasm-bindgen classes have.

```mermaid
classDiagram
KernelCanvas3D --> KernelCanvas3DFactory : made by
KernelSceneCanvas --> KernelSceneCanvasFactory : made by
```

## The server handle
Lines: 102-180
KernelServerHandle describes the Server class as the runtime uses it. Most methods take and return JSON strings: start, resume and next drive dispatches, holdsLane reports a parked dispatch, and resolveRows and resumeResolve resolve row sets. Others cover os grants and anchors, TLS completion, bootMounts and routeMounts, clientView, browserRuns, contractQuery, mounting clients, the tick relay and tick clock, setCapabilities, fork and free. The doc comments cite rules such as EXEC-DIST-8 and EXEC-STORE-4.

```mermaid
classDiagram
KernelServerHandle --> KernelGpuHost : installGpu
KernelServerHandle --> KernelServerHandle : fork
KernelModule --> KernelServerClass : Server
```

## Native os host and module
Lines: 182-233
NativeOsServer is a Pick type selecting setOsAnchors from the server handle. NativeOsHost and NativeOsHostClass describe the native add-on: its constructor takes anchors and a completion callback, and its methods answer, answerKeyed, cancel and close. KernelServerClass has a constructor signature taking the resolved schema JSON and an optional lazy folder.

KernelModule extends KernelEvaluatorExports from core and adds the Server class, an optional OsHost absent from the wasm build, glob and address helpers, os completion functions, substrateCompletionEvent, callCompletionEvent, tabUrlMatches, parseEventRequest and installLanguage. Extending an interface means the module has everything the base declares plus these.

## How the crate uses it
Lines: 233-233
The engine, host, os-port and fetch-port files import these types, and the package index re-exports the file. The real implementations are the wasm and native kernel packages, defined elsewhere.
