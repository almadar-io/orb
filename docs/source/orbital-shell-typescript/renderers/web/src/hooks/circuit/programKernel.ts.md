## What this file is for
Lines: 1-14
This file holds the rule of one client kernel per program, cited in the header as EXEC-LOAD-2. A program's pages, and the lazy pages it opens, run in the kernel that its first page built, and each lazy page's program is loaded into that kernel once. The reason is that the server session holds every page's frames, so a kernel per page would refuse the frames of a page it had left.

The file imports createContext from React and the KernelInstance type from the kernel-wire library. ProgramKernel is an interface with a type parameter K that defaults to KernelInstance. It has one method, open, taking a key, a make function that returns a promise of a kernel and a load function that takes a kernel. It returns a promise of the kernel.

## The factory
Lines: 16-36
createProgramKernel is a generic factory returning an object that closes over two variables: kernel, a promise or undefined, and opened, a Map from key to promise. open first looks the key up and returns the held promise if there is one, so asking twice yields the same promise. Otherwise it takes the current kernel promise as base. If there is none, it calls make to build the first kernel; if there is one, it chains with then, runs load on the existing kernel and returns it.

The promise is stored in opened before it settles. The kept promise is the next one when it is the first kernel, or next with a rejection handler that falls back to base, so a page whose program fails to load fails alone and later pages load into the kernel as it was. The catch handler then removes the key and, if the failed one was the first kernel and is still current, clears kernel.

```mermaid
stateDiagram-v2
[*] --> Empty
Empty --> Building : first open
Building --> Held : make resolved
Held --> Held : open loads a page
Building --> Empty : make failed
```

## The context
Lines: 38-38
ProgramKernelContext is a React context holding a ProgramKernel or null. A circuit kernel hook elsewhere reads it to share one kernel across pages.
