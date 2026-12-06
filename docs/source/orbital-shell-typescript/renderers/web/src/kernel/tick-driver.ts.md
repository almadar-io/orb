## What this file is for
Lines: 1-9
This file is the poll-mode tick driver for a browser host. On every animation frame it runs the kernel's frame function with the current time and applies the resulting FrameWire. If a frame is still being folded, the next animation frame is skipped, so a slow fold never stacks frames, and the kernel drops the beats that were missed. A hidden page pauses the kernel's clock and stops polling. The header cites a rule, EXEC-CONC-8, about the order a frame's dispatches owe the host.

Imports are types from shell-runtime: LocalFoldKernel, applyFrame with FrameApplied and FramePostPort, and HeldValues. The tests and hosts can give the driver any object that has the right methods because the driver works through port interfaces.

## Port interfaces
Lines: 10-30
TickKernelPort has four methods: frame, taking a time in milliseconds and returning a string or undefined, framePause, frameResume and tickCount. VisibilityPort has hidden and onChange, which returns an unsubscribe function. TickFramePorts groups the kernel, a client LocalFoldKernel, an optional post port, written as FramePostPort or undefined so the field must be present, and held values. A port interface is how the file stays independent of the real browser: the driver sees only these methods.

## Running one frame
Lines: 31-34
runTickFrame takes the ports and a function that gives the time. It calls kernel.frame with the current time and passes the result to applyFrame together with the client, the post port and the held values. It returns the promise of a FrameApplied. A comment says hosts that step on demand also share it.

## The driver
Lines: 36-113
TickDriverPorts extends TickFramePorts with now, requestFrame, cancelFrame, the visibility port and two optional callbacks. An interface can extend another to add fields. TickDriver has start and stop.

createTickDriver keeps four variables in a closure: the frame handle, a pending flag, a stopped flag starting true and an unsubscribe function. arm requests a frame if the driver is running, has none queued and the page is visible. disarm cancels the queued frame. runFrame awaits runTickFrame and reports the result through onApplied only when something fired or an error occurred.

onFrame is a function declaration, so it is hoisted, and arm can refer to it before its line. It clears the handle. If there are no ticks it stops itself. Otherwise it re-arms first, then returns if a frame is pending; otherwise it sets pending and runs a frame, sending errors to onError and clearing pending in finally.

onVisibility pauses the kernel clock and disarms when the page hides, and resumes and re-arms when it shows. start does nothing if already running or there are no ticks; otherwise it subscribes to visibility, pauses if hidden and arms. stop sets stopped, disarms and unsubscribes.

```mermaid
stateDiagram-v2
[*] --> Stopped
Stopped --> Armed : start
Armed --> Running : frame fires
Running --> Armed : frame settled
Armed --> Paused : page hidden
Paused --> Armed : page visible
Armed --> Stopped : stop
```

## How the crate uses it
Lines: 113-113
The web package index re-exports this module. The browser host builds a driver with real animation-frame functions and starts it after ticks mount. The kernel and the frame applier are defined in the shared runtime.
