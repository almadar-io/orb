## What this file is for
Lines: 1-24
This file loads and initialises the Almadar kernel for Node. The header says it is Node-only, and the imports show why: createRequire, readFileSync, path joining and pathToFileURL. It also pulls in installKernelEvaluator from core, readLanguageBundle from core language-data, the installed kernel package as a namespace, and shell-runtime types.

LoadedKernel is an interface that extends two others, KernelModule and KernelMemoryStoreExports, and adds initSync. An interface may extend several interfaces, which merges their members. hasMemoryStore is a type guard: its return type kernel is KernelModule and KernelMemoryStoreExports tells the compiler that a true result narrows the value. nativeMemoryOf uses it and throws a clear error when the kernel has no MemoryStore, otherwise wraps a new MemoryStore in a NativeMemoryPersistenceAdapter.

## One initialisation per kernel
Lines: 25-44
LoadKernelOptions requires languageFrom, the place the installed core and std packages are found. A WeakSet named initialised remembers which kernel objects are done. A WeakSet holds its members weakly, so a discarded kernel can be garbage collected.

initOnce is the single place a kernel is initialised. If the kernel is already in the set it returns it. Otherwise it runs initSync with the wasm bytes when given, installs the language by passing the language bundle as JSON text, installs the kernel evaluator into core, and records the kernel. The comment notes the first install wins.

```mermaid
flowchart LR
A[Loaded kernel] --> B[initOnce]
B --> C[Wasm init]
B --> D[Install language]
B --> E[Install evaluator]
```

## Loading the wasm kernel
Lines: 45-62
loadInstalledKernel is async. It reads kernel.wasm resolved from the kernel package through createRequire on import.meta.url, and calls initOnce with the namespace import. Per its comment, a missing package rejects rather than falling back.

loadKernelModule takes a directory, builds a file URL for the generated JavaScript glue, and loads it with a dynamic import, which is an import expression evaluated at runtime and returning a promise. It passes the wasm bytes only when the module is not yet initialised.

## Loading the native add-on
Lines: 63-92
NATIVE_PLATFORMS is a Record mapping a platform and architecture string to a package suffix, such as win32-x64 to windows-x64. resolveNativeAddon prefers the environment variable ALMADAR_KERNEL_NODE, else looks up the current platform, throws when none is shipped, and resolves kernel.node inside the matching orb package using a require rooted at the given folder.

loadNativeKernelModule loads the add-on with a require call, which can load native code, and initialises it without wasm bytes. The doc comment says it has the same API as the wasm module.

## How the crate uses it
Lines: 92-92
The package index re-exports this file. The kernel program and server runtime files call these loaders to get a kernel. Kernel types come from shell-runtime and core, defined elsewhere.
