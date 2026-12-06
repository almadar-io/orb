## What this file is for
Lines: 1-5
This small Node-only file supplies the operating system port of the native kernel add-on. It imports homedir from node os, dirname from path, and from shell-runtime createNativeOsPort and the types KernelModule, KernelServerHandle, OsAnchors and OsHostPort. It sits in the Node host of the TypeScript shell.

## The anchors
Lines: 6-10
nodeOsAnchors returns an OsAnchors value saying where the home marker and the dot marker resolve for this process: the home directory, the working directory, the executable directory and the executable path, plus the environment. The environment is built with Object.fromEntries over the entries of process.env, using flatMap to drop undefined values, because process.env values may be undefined. A flatMap that returns an empty array or a one-item array is a filter and a map in one pass.

## The native host
Lines: 11-15
nativeOsHost takes a kernel module and a function that returns the server handle. When the kernel has no OsHost member, as in the wasm module, it returns undefined, and the doc comment says those os asks stay unsupported. Otherwise it calls createNativeOsPort with the OsHost class, the anchors and the server function. Passing the handle as a function delays its lookup until needed.

```mermaid
flowchart LR
A[Kernel module] --> B[nativeOsHost]
C[nodeOsAnchors] --> B
D[Server handle] --> B
B --> E[OsHostPort]
```

## How the crate uses it
Lines: 15-15
It is not re-exported by the package index shown in this batch, so the Node runtime files import it directly. The port types are defined in shell-runtime.
