## What this file is for
Lines: 1-19

This file holds the React context that supplies the WebAssembly kernel to every circuit. Its header says every circuit runs on the Rust client-role kernel compiled to WebAssembly, that the host supplies the loader so the UI package imports none of the kernel package, and that the provider loads the module once and shares it. A circuit with no provider is an error, never a fallback engine.

The imports bring in React's createContext, useContext and useMemo, installKernelEvaluator from the core package, installNativeLanguages from the syntax package, the KernelLoader and KernelModule types from lib/kernel-wire, and kernelEngine with its host and value types from the sibling kernel-engine file. The file re-exports kernelEngine and those two types so consumers import them from here.

## Context, hook and error
Lines: 20-32

KernelEngineContext is created with a default of null, typed as KernelEngineValue or null. useKernelEngine is a one-line hook around useContext that returns the nearest value or null. Returning null instead of throwing lets callers decide how to fail.

KernelLoaderMissingError extends Error, the built-in error class, and its constructor calls super with a fixed message that tells the developer to wrap the app in KernelEngineProvider or to pass kernelLoader to OrbPreview. Extending Error gives a distinct type that can be checked with instanceof.

```mermaid
classDiagram
Error <|-- KernelLoaderMissingError
KernelEngineContext --> KernelEngineValue : holds
```

## The provider
Lines: 34-51

KernelEngineProviderProps extends KernelEngineHost, an interface defined in kernel-engine, and adds loader and optional children. KernelEngineProvider destructures loader, scheduleFrame, os, gpu, canvas3d, sceneCanvas and children.

Its body is a useMemo that depends on all of those host inputs, so the value is rebuilt only when one changes. Inside, a local variable module holds a Promise of the kernel module. The load function calls the loader, and in the then callback it runs installKernelEvaluator and installNativeLanguages before returning the loaded module. The call passed to kernelEngine uses the nullish assignment operator, module ??= load(), which assigns only when module is still undefined. This is a memoised promise: the first call starts loading and every later call gets the same promise, so the WebAssembly loads once.

```mermaid
sequenceDiagram
participant Circuit
participant KernelEngineProvider
participant loader
Circuit->>KernelEngineProvider: ask for module
KernelEngineProvider->>loader: first call only
loader->>KernelEngineProvider: KernelModule
KernelEngineProvider->>Circuit: same promise afterwards
```

## How the rest of the crate uses it
Lines: 51-51

Circuits read the engine with useKernelEngine, and previews such as OrbPreview pass a kernelLoader instead. The engine builder kernelEngine and the wire types are defined in other files.
