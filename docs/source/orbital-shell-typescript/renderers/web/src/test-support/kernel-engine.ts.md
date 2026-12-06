## What this file is for
Lines: 1-26

This file loads the real WebAssembly kernel inside tests running under Node. It imports Node's file, module, path and URL helpers, installKernelEvaluator from the core package, installNativeLanguages from the syntax package, the OrbitalSchema type, readLanguageBundle from the core language-data subpath, and kernelEngine with its value type from the providers' kernel-engine file.

Two private interfaces describe the compiled module. WasmGlue extends Omit of KernelModule with the key isolate removed, and adds initSync, which takes a compiled WebAssembly.Module, and installLanguage, which takes a JSON string. Omit builds an object type without named keys. InstanceFactory has createKernelInstance, which returns a promise of the module without isolate. resolveInstalled is the resolve function of a require created with createRequire from the file's own URL, which lets an ES module resolve installed package paths the way CommonJS does.

isolatingModule takes a loaded module, a factory and the compiled WebAssembly module, and returns a full KernelModule by spreading the loaded one and adding an isolate function. Isolate creates one more instance from the same compiled module with the test language, then wraps that instance with isolatingModule again, so isolated instances can themselves be isolated.

## Finding the kernel files
Lines: 28-58

kernelFiles reads the environment variable ALMADAR_KERNEL_DIR. When it is set and non-empty it returns paths under that directory's pkg folder, so a test can run an unpublished build. Otherwise it resolves the glue, instance and wasm paths from the installed kernel package. kernelAvailable checks with existsSync inside try and catch, returning false when resolution throws, and KERNEL_AVAILABLE holds that answer once.

load is async. It imports the glue and instance modules by file URL with a comment telling Vite to leave the dynamic import alone, reads the wasm bytes into a WebAssembly.Module, initialises the glue synchronously, installs the test language, wraps it with isolatingModule, installs the kernel evaluator and the native languages, and returns the module.

```mermaid
sequenceDiagram
participant Test
participant load
participant Glue
Test->>load: loadTestKernel
load->>Glue: initSync wasm
load->>Glue: installLanguage
load->>Test: KernelModule
```

## Shared constants and the engine
Lines: 60-77

TEST_TYPE_CONTRACT_VERSION is typed with NonNullable of the schema's typeContractVersion field, so a version bump in the core type makes this line fail to compile. TEST_STAMP picks that one field from OrbitalSchema with Pick. TEST_LANGUAGE is the language bundle read from the current working directory, serialised with JSON.stringify.

shared holds a promise, and loadTestKernel uses the nullish assignment operator so the module is loaded once and every caller shares it. KERNEL_ENGINE is built with kernelEngine over loadTestKernel. ENGINES is a readonly array of name and engine pairs, which holds the kernel pair only when the kernel is available, so test tables can skip cleanly.

## Fresh instances and warming
Lines: 79-101

loadFreshClientKernel loads the client-build kernel, from the pkg-client folder or the installed client subpaths. It appends a random query string to the glue URL, which makes the module loader treat it as a new module, so the instance has its own state. The rest repeats load. warmKernel returns early when no kernel is available, otherwise it loads the module and imports the kernel client file, so a timing-sensitive test does not pay for the first load.

The other test-support helpers and many hook tests use KERNEL_ENGINE, ENGINES and loadTestKernel. The kernel module type is defined in lib/kernel-wire.
