## What this file is for
Lines: 1-1

This small file is the web renderer's thin layer over a shared module. Its first line is a star re-export from the shell-runtime local-store-transport module, which makes every public name of that module available from here. A star export forwards all names of another module in one line.

## The imports
Lines: 2-4

The second line imports openLocalKernel under the alias openSharedLocalKernel, together with the LocalKernelOptions type. The alias is needed because this file defines its own function with the same name. The third line imports readPageFacts from the shell-browser page-facts module, and the fourth imports webHostActions from lib/host-actions. Both are the browser's own answers that the shared module must not know about.

## The wrapper function
Lines: 6-8

openLocalKernel has the same name as the shared one, which is allowed because a local declaration takes precedence over a name pulled in by a star export. Its parameter is LocalKernelOptions and its return type is ReturnType of the shared function, a utility type that reads the result type from a function type.

The body calls the shared function with the options spread, then sets pageFacts to the caller's value or readPageFacts, and hostActions to the caller's value or webHostActions. The nullish operator means a caller's explicit value wins and the browser defaults fill the gaps. The shared module thus gets page facts and host actions without knowing about the DOM.

```mermaid
flowchart LR
A[Caller options] --> B[openLocalKernel]
C[readPageFacts] --> B
D[webHostActions] --> B
B --> E[shared openLocalKernel]
```

Browser store code in this folder imports openLocalKernel and the other shared names from this file, and the runtime index re-exports them. The shared transport itself is defined in the shell-runtime package.
