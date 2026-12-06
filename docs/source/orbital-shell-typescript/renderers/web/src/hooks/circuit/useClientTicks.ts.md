## What this file is for
Lines: 1-23
This file defines useClientTicks, a small hook that runs the kernel's tick clock for a circuit. The kernel decides which declared ticks are due and runs them: startFrames on the kernel client schedules one host frame per scheduled frame and pauses while the document is hidden. This hook only starts and stops that clock and hands each frame's outcomes to the painter.

The imports are React's createContext, useContext and useEffect, the ClientKernelOutcome type from the package index, the KernelClient type and the FrameScheduler type. UseClientTicksOptions is an interface. kernelClient is typed as Pick of KernelClient with only startFrames, so the hook demands the least it needs and tests can pass a tiny object. onKernelFrame paints outcomes. scheduleFrame is optional. hostRunsProgram says a host such as an extension worker runs the whole program, ticks included, so this view runs none.

```mermaid
flowchart LR
A[useClientTicks] --> B[startFrames]
B --> C[onKernelFrame]
D[ClientTicksPausedContext] --> A
```

## The hook
Lines: 25-35
ClientTicksPausedContext is a boolean context defaulting to false, set to true by a host that holds its preview paused, so the circuits under it run no tick. useClientTicks destructures the options, reads the context, and runs a useEffect. The effect returns early, with nothing to clean up, when the host runs the program or the context is paused. Otherwise it returns the value of startFrames, which is the stop function, so React calls it as the cleanup. The effect restarts whenever any dependency changes.

The circuit composer in the web renderer, defined elsewhere, calls this hook with its kernel client and painter.
