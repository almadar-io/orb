## What this file is for
Lines: 1-11

This file defines the kernel engine value that a KernelEngineProvider supplies, and the function that builds it. The header says it is kept apart from the React context so a module that only builds engines imports no provider. All its imports are type-only: KernelModule from lib/kernel-wire, FrameScheduler from lib/kernel-frames, OsHostPort from the shell-runtime os port, and three factory types from the shell-runtime wire module. Type-only imports cost nothing at run time.

## The engine value and host interfaces
Lines: 12-39

KernelEngineValue lists what a circuit's engine offers. loadModule resolves the initialised kernel module and is shared by every circuit under the provider. scheduleFrame is the optional frame clock, defaulting to requestAnimationFrame when absent. os is the optional host port for operating system asks, and without it those asks are denied. gpu is an optional function returning the GPU answerer, and without it a gpu ask answers unsupported. isolated is a function returning another KernelEngineValue running on a new instance of the kernel module with its own memory, for a guest's view. canvas3d and sceneCanvas are optional factories for 3D and scene canvases.

KernelEngineHost lists what a host gives an engine beside its loader. Its gpu field differs from the engine's: it takes a KernelModule and returns a KernelGpuHost, because a kernel installs only a GPU answerer made from its own instance. Optional fields with a question mark let each host supply just what it has.

```mermaid
classDiagram
class KernelEngineHost
class KernelEngineValue
KernelEngineHost --> KernelEngineValue : kernelEngine builds
KernelEngineValue --> KernelEngineValue : isolated
```

## The kernelEngine function
Lines: 41-63

kernelEngine takes a loadModule function and a host with a default of an empty object, and destructures the host. Two let variables, loaded and gpuHost, hold the module and the GPU answerer once they exist. This is closure state: the returned functions keep access to them after kernelEngine returns.

ready calls loadModule and stores the module as a side effect of the then callback, using an assignment as the returned value. loadedModule returns the stored module or throws an Error saying the GPU answerer is made once the module has loaded.

The returned object uses spread with conditional objects, so a field is present only when the host supplied it. The gpu entry is a function using the nullish assignment operator, so the answerer is made once from the loaded module and then reused. canvas3d and sceneCanvas wrap the host factories so they first wait for ready. isolated returns a new engine whose loader chains ready with module.isolate, memoised in a local variable, again with the nullish assignment, and passes the same host along.

```mermaid
sequenceDiagram
participant Circuit
participant kernelEngine
participant KernelModule
Circuit->>kernelEngine: isolated
kernelEngine->>KernelModule: isolate
KernelModule->>kernelEngine: own instance
```

The KernelEngineProvider in KernelEngineContext calls kernelEngine, and guest views call isolated. The module and port types are defined in other files.
