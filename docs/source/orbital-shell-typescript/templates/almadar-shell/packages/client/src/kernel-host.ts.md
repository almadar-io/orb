## What this file is for
Lines: 1-17

This module loads the WebAssembly client kernel once. Its header says it fetches and instantiates the kernel from the kernel package's client entry for the renderer's KernelEngineProvider and for main.tsx, which starts it at boot, through the one browser loader that the Chrome worker also uses. The language data is installed there once and the engine never installs it again.

The imports are the init function and the whole kernel namespace, written as default plus star, the URL of the wasm file through Vite's question-mark-url suffix, which makes the bundler emit the file and give its address, a createKernelInstance function, and the shared loader with its type. A module-level variable named loaded holds the pending promise.

## The loader function
Lines: 18-30

loadKernel takes a language file name and returns a Promise of IsolatingKernel, a generic type with the kernel namespace type and the instance type as arguments. The typeof operator on a namespace import gives the type of the whole module.

It uses the nullish assignment operator to start the load only once. loadBrowserKernel receives the init function, the glue namespace, the instance factory, the wasm address and the language file address under the base URL. The catch handler clears the cache and rethrows so a failed load can be retried.

```mermaid
flowchart LR
A[init and glue] --> D[loadBrowserKernel]
B[wasm url] --> D
C[language file] --> D
D --> E[kernel promise]
```

## How the template uses it
Lines: 30-30

main.tsx starts the load at boot and App.tsx passes loadKernel to the KernelEngineProvider, so both share the one cached promise. The loader itself is defined in the shell-browser package.
